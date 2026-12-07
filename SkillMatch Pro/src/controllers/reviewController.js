const pool = require("../config/database");
const { criarNotificacao } = require("../utils/notifications");

async function listarPendentes(req, res) {
  try {
    const resultado = await pool.query(
      `SELECT
                appointments.id AS appointment_id,
                appointments.scheduled_at,
                services.title AS servico,
                users.name AS profissional
             FROM appointments
             INNER JOIN services ON appointments.service_id = services.id
             INNER JOIN users ON appointments.professional_id = users.id
             LEFT JOIN reviews ON appointments.id = reviews.appointment_id
             WHERE appointments.client_id = $1
             AND appointments.status = 'concluido'
             AND reviews.id IS NULL
             ORDER BY appointments.scheduled_at DESC`,
      [req.session.usuario.id],
    );

    res.json({
      agendamentos: resultado.rows,
    });
  } catch (error) {
    console.error("Erro ao buscar serviços para avaliação:", error);

    res.status(500).json({
      mensagem: "Erro ao buscar serviços disponíveis para avaliação.",
    });
  }
}

async function cadastrarAvaliacao(req, res) {
  const { appointment_id, rating, comment } = req.body;

  const nota = Number(rating);

  if (!appointment_id || !Number.isInteger(nota) || nota < 1 || nota > 5) {
    return res.status(400).json({
      mensagem: "Informe um agendamento e uma nota entre 1 e 5.",
    });
  }

  try {
    const agendamento = await pool.query(
      `SELECT professional_id
             FROM appointments
             WHERE id = $1
             AND client_id = $2
             AND status = 'concluido'`,
      [appointment_id, req.session.usuario.id],
    );

    if (agendamento.rowCount === 0) {
      return res.status(404).json({
        mensagem: "Agendamento não encontrado ou ainda não foi concluído.",
      });
    }

    await pool.query(
      `INSERT INTO reviews
                (appointment_id, client_id, professional_id, rating, comment)
             VALUES ($1, $2, $3, $4, $5)`,
      [
        appointment_id,
        req.session.usuario.id,
        agendamento.rows[0].professional_id,
        nota,
        comment || null,
      ],
    );

    criarNotificacao(
      agendamento.rows[0].professional_id,
      "Nova avaliação recebida",
      "Um cliente publicou uma avaliação sobre um serviço realizado.",
      "avaliacao",
      Number(appointment_id),
    ).catch((error) =>
      console.error("Erro ao notificar nova avaliação:", error),
    );

    res.status(201).json({ mensagem: "Avaliação enviada com sucesso!" });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        mensagem: "Este agendamento já recebeu uma avaliação.",
      });
    }

    console.error("Erro ao cadastrar avaliação:", error);

    res.status(500).json({
      mensagem: "Erro ao registrar sua avaliação.",
    });
  }
}

async function listarAvaliacoesProfissional(req, res) {
  try {
    const resultado = await pool.query(
      `SELECT
                reviews.rating,
                reviews.comment,
                reviews.created_at,
                users.name AS cliente,
                services.title AS servico
             FROM reviews
             INNER JOIN users ON reviews.client_id = users.id
             INNER JOIN appointments ON reviews.appointment_id = appointments.id
             INNER JOIN services ON appointments.service_id = services.id
             WHERE reviews.professional_id = $1
             ORDER BY reviews.created_at DESC`,
      [req.session.usuario.id],
    );

    res.json({
      avaliacoes: resultado.rows,
    });
  } catch (error) {
    console.error("Erro ao listar avaliações:", error);

    res.status(500).json({
      mensagem: "Erro ao buscar avaliações recebidas.",
    });
  }
}

module.exports = {
  listarPendentes,
  cadastrarAvaliacao,
  listarAvaliacoesProfissional,
};
