const pool = require("../config/database");
const { criarNotificacao } = require("../utils/notifications");

async function listarPendentes(req, res) {
  try {
    const resultado = await pool.query(
      `SELECT
                appointments.id AS appointment_id,
                appointments.scheduled_at,
                services.title AS servico,
                services.price AS valor,
                users.name AS profissional
             FROM appointments
             INNER JOIN services ON appointments.service_id = services.id
             INNER JOIN users ON appointments.professional_id = users.id
             LEFT JOIN payments ON appointments.id = payments.appointment_id
             WHERE appointments.client_id = $1
             AND appointments.status = 'confirmado'
             AND payments.id IS NULL
             ORDER BY appointments.scheduled_at ASC`,
      [req.session.usuario.id],
    );

    res.json({ pagamentos: resultado.rows });
  } catch (error) {
    console.error("Erro ao buscar pagamentos pendentes:", error);

    res.status(500).json({
      mensagem: "Erro ao buscar pagamentos pendentes.",
    });
  }
}

async function realizarPagamento(req, res) {
  const { appointment_id, method } = req.body;

  if (!appointment_id || !["pix", "cartao"].includes(method)) {
    return res.status(400).json({
      mensagem: "Informe um agendamento e uma forma de pagamento válida.",
    });
  }

  const conexao = await pool.connect();

  try {
    await conexao.query("BEGIN");

    const agendamento = await conexao.query(
      `SELECT
                appointments.id,
                appointments.professional_id,
                services.price
             FROM appointments
             INNER JOIN services ON appointments.service_id = services.id
             WHERE appointments.id = $1
             AND appointments.client_id = $2
             AND appointments.status = 'confirmado'
             FOR UPDATE OF appointments`,
      [appointment_id, req.session.usuario.id],
    );

    if (agendamento.rowCount === 0) {
      await conexao.query("ROLLBACK");

      return res.status(404).json({
        mensagem: "Agendamento não encontrado ou ainda não confirmado.",
      });
    }

    const pagamentoExistente = await conexao.query(
      "SELECT id FROM payments WHERE appointment_id = $1",
      [appointment_id],
    );

    if (pagamentoExistente.rowCount > 0) {
      await conexao.query("ROLLBACK");

      return res.status(409).json({
        mensagem: "Este agendamento já possui um pagamento registrado.",
      });
    }

    await conexao.query(
      `INSERT INTO payments
                (appointment_id, amount, method, status)
             VALUES ($1, $2, $3, 'aprovado')`,
      [appointment_id, agendamento.rows[0].price, method],
    );

    await conexao.query("COMMIT");

    criarNotificacao(
      agendamento.rows[0].professional_id,
      "Pagamento recebido",
      "Um cliente realizou o pagamento de um serviço.",
      "pagamento",
      Number(appointment_id),
    ).catch((error) => console.error("Erro ao notificar pagamento:", error));

    criarNotificacao(
      req.session.usuario.id,
      "Pagamento aprovado",
      "Seu pagamento simulado foi registrado com sucesso.",
      "pagamento",
      Number(appointment_id),
    ).catch((error) =>
      console.error("Erro ao notificar cliente sobre pagamento:", error),
    );

    res.status(201).json({
      mensagem: "Pagamento simulado realizado com sucesso!",
    });
  } catch (error) {
    await conexao.query("ROLLBACK");

    console.error("Erro ao realizar pagamento:", error);

    res.status(500).json({
      mensagem: "Erro ao registrar o pagamento.",
    });
  } finally {
    conexao.release();
  }
}

async function listarPagamentosCliente(req, res) {
  try {
    const resultado = await pool.query(
      `SELECT
                payments.id,
                payments.amount,
                payments.method,
                payments.status,
                payments.created_at,
                services.title AS servico,
                users.name AS profissional
             FROM payments
             INNER JOIN appointments ON payments.appointment_id = appointments.id
             INNER JOIN services ON appointments.service_id = services.id
             INNER JOIN users ON appointments.professional_id = users.id
             WHERE appointments.client_id = $1
             ORDER BY payments.created_at DESC`,
      [req.session.usuario.id],
    );

    res.json({ pagamentos: resultado.rows });
  } catch (error) {
    console.error("Erro ao listar pagamentos do cliente:", error);

    res.status(500).json({
      mensagem: "Erro ao buscar histórico de pagamentos.",
    });
  }
}

async function listarPagamentosProfissional(req, res) {
  try {
    const resultado = await pool.query(
      `SELECT
                payments.id,
                payments.amount,
                payments.method,
                payments.status,
                payments.created_at,
                services.title AS servico,
                users.name AS cliente
             FROM payments
             INNER JOIN appointments ON payments.appointment_id = appointments.id
             INNER JOIN services ON appointments.service_id = services.id
             INNER JOIN users ON appointments.client_id = users.id
             WHERE appointments.professional_id = $1
             ORDER BY payments.created_at DESC`,
      [req.session.usuario.id],
    );

    res.json({ pagamentos: resultado.rows });
  } catch (error) {
    console.error("Erro ao listar pagamentos do profissional:", error);

    res.status(500).json({
      mensagem: "Erro ao buscar pagamentos recebidos.",
    });
  }
}

module.exports = {
  listarPendentes,
  realizarPagamento,
  listarPagamentosCliente,
  listarPagamentosProfissional,
};
