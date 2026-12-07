const pool = require("../config/database");
const { criarNotificacao } = require("../utils/notifications");

async function solicitarAgendamento(req, res) {
  const { service_id, scheduled_at, notes } = req.body;

  if (!service_id || !scheduled_at) {
    return res.status(400).json({
      mensagem: "Informe o serviço, a data e o horário.",
    });
  }

  if (
    typeof scheduled_at !== "string" ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(scheduled_at)
  ) {
    return res.status(400).json({
      mensagem: "Informe uma data e horário válidos.",
    });
  }

  const dataAgendamento = new Date(scheduled_at);

  if (
    Number.isNaN(dataAgendamento.getTime()) ||
    dataAgendamento <= new Date()
  ) {
    return res.status(400).json({
      mensagem: "Escolha uma data e horário futuros.",
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const servico = await client.query(
      `SELECT services.id, services.professional_id, services.duration_minutes
             FROM services
             INNER JOIN users ON users.id = services.professional_id
             WHERE services.id = $1
             AND users.account_active = TRUE`,
      [service_id],
    );

    if (servico.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        mensagem: "Serviço não encontrado.",
      });
    }

    const profissionalId = servico.rows[0].professional_id;
    const duracao = Number(servico.rows[0].duration_minutes);

    await client.query(
      `SELECT pg_advisory_xact_lock(
                hashtext($1),
                hashtext($2)
            )`,
      [String(profissionalId), scheduled_at.slice(0, 10)],
    );

    const disponibilidade = await client.query(
      `SELECT id
             FROM professional_availability
             WHERE professional_id = $1
             AND weekday = EXTRACT(DOW FROM $2::timestamp)::INTEGER
             AND active = TRUE
             AND start_time <= $2::timestamp::time
             AND end_time >= (
                 $2::timestamp::time + ($3 * INTERVAL '1 minute')
             )
             LIMIT 1`,
      [profissionalId, scheduled_at, duracao],
    );

    if (disponibilidade.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(400).json({
        mensagem:
          "O serviço não cabe no período de disponibilidade do profissional.",
      });
    }

    const conflito = await client.query(
      `SELECT a.id
             FROM appointments a
             INNER JOIN services s ON s.id = a.service_id
             WHERE a.professional_id = $1
             AND a.status IN ('pendente', 'confirmado', 'aguardando_confirmacao', 'em_revisao')
             AND a.scheduled_at < (
                 $2::timestamp + ($3 * INTERVAL '1 minute')
             )
             AND (
                 a.scheduled_at +
                 (s.duration_minutes * INTERVAL '1 minute')
             ) > $2::timestamp
             LIMIT 1`,
      [profissionalId, scheduled_at, duracao],
    );

    if (conflito.rowCount > 0) {
      await client.query("ROLLBACK");
      return res.status(400).json({
        mensagem:
          "Esse período já possui um agendamento. Escolha outro horário.",
      });
    }

    const resultado = await client.query(
      `INSERT INTO appointments
                (client_id, professional_id, service_id, scheduled_at, notes)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
      [
        req.session.usuario.id,
        profissionalId,
        service_id,
        scheduled_at.replace("T", " "),
        notes || null,
      ],
    );

    await client.query("COMMIT");

    criarNotificacao(
      profissionalId,
      "Nova solicitação de agendamento",
      "Um cliente solicitou um novo horário para um dos seus serviços.",
      "agendamento",
      resultado.rows[0].id,
    ).catch((error) =>
      console.error("Erro ao notificar novo agendamento:", error),
    );

    res.status(201).json({
      mensagem: "Solicitação de agendamento enviada com sucesso!",
      agendamento: resultado.rows[0],
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Erro ao solicitar agendamento:", error);

    res.status(500).json({
      mensagem: "Erro ao solicitar agendamento.",
    });
  } finally {
    client.release();
  }
}

async function listarAgendamentosProfissional(req, res) {
  try {
    const resultado = await pool.query(
      `SELECT
                appointments.id,
                appointments.scheduled_at,
                appointments.status,
                appointments.notes,
                users.name AS cliente,
                users.phone AS telefone,
                services.title AS servico,
                services.price AS preco,
                prova.status AS status_comprovacao,
                prova.client_feedback AS retorno_cliente
             FROM appointments
             INNER JOIN users ON appointments.client_id = users.id
             INNER JOIN services ON appointments.service_id = services.id
             LEFT JOIN LATERAL (
                SELECT status, client_feedback
                FROM service_proofs
                WHERE appointment_id = appointments.id
                ORDER BY submitted_at DESC
                LIMIT 1
             ) prova ON TRUE
             WHERE appointments.professional_id = $1
             ORDER BY appointments.scheduled_at ASC`,
      [req.session.usuario.id],
    );

    res.json({
      agendamentos: resultado.rows,
    });
  } catch (error) {
    console.error("Erro ao listar agendamentos:", error);

    res.status(500).json({
      mensagem: "Erro ao buscar agendamentos.",
    });
  }
}

async function atualizarStatusAgendamento(req, res) {
  const { id } = req.params;
  const { status } = req.body;

  const transicoes = {
    confirmado: "pendente",
    cancelado: "pendente",
  };

  if (!transicoes[status]) {
    return res.status(400).json({
      mensagem: "Status inválido.",
    });
  }

  try {
    const resultado = await pool.query(
      `UPDATE appointments
             SET status = $1
             WHERE id = $2
             AND professional_id = $3
             AND status = $4
             RETURNING id, client_id, professional_id`,
      [status, id, req.session.usuario.id, transicoes[status]],
    );

    if (resultado.rowCount === 0) {
      return res.status(404).json({
        mensagem: "Agendamento não encontrado ou não permite essa alteração.",
      });
    }

    criarNotificacao(
      resultado.rows[0].client_id,
      status === "confirmado"
        ? "Agendamento confirmado"
        : "Agendamento cancelado",
      status === "confirmado"
        ? "O profissional confirmou sua solicitação de agendamento."
        : "O profissional cancelou sua solicitação de agendamento.",
      "agendamento",
      Number(id),
    ).catch((error) =>
      console.error("Erro ao notificar alteração de agendamento:", error),
    );

    res.json({ mensagem: "Agendamento atualizado com sucesso!" });
  } catch (error) {
    console.error("Erro ao atualizar agendamento:", error);

    res.status(500).json({
      mensagem: "Erro ao atualizar o agendamento.",
    });
  }
}

async function listarAgendamentosCliente(req, res) {
  try {
    const resultado = await pool.query(
      `SELECT
                appointments.id,
                appointments.scheduled_at,
                appointments.status,
                appointments.notes,
                services.title AS servico,
                services.price AS preco,
                users.name AS profissional
             FROM appointments
             INNER JOIN services ON appointments.service_id = services.id
             INNER JOIN users ON appointments.professional_id = users.id
             WHERE appointments.client_id = $1
             ORDER BY appointments.scheduled_at DESC`,
      [req.session.usuario.id],
    );

    res.json({
      agendamentos: resultado.rows,
    });
  } catch (error) {
    console.error("Erro ao listar agendamentos do cliente:", error);

    res.status(500).json({
      mensagem: "Erro ao buscar seus agendamentos.",
    });
  }
}

module.exports = {
  solicitarAgendamento,
  listarAgendamentosProfissional,
  atualizarStatusAgendamento,
  listarAgendamentosCliente,
};
