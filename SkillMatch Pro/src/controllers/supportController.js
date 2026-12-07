const pool = require("../config/database");
const { criarNotificacao } = require("../utils/notifications");

async function registrarDenuncia(req, res) {
  const appointmentId = Number(req.body.appointment_id);
  const category = String(req.body.category || "").trim();
  const description = String(req.body.description || "").trim();
  const categoriasPermitidas = [
    "Comportamento",
    "Qualidade do serviço",
    "Pagamento",
    "Comunicação",
    "Outro",
  ];

  if (
    !Number.isInteger(appointmentId) ||
    appointmentId <= 0 ||
    !categoriasPermitidas.includes(category) ||
    description.length < 10 ||
    description.length > 2000
  ) {
    return res
      .status(400)
      .json({
        mensagem:
          "Selecione um agendamento, uma categoria e descreva o problema em pelo menos 10 caracteres.",
      });
  }

  try {
    const agendamento = await pool.query(
      `SELECT id, client_id, professional_id
             FROM appointments
             WHERE id = $1 AND (client_id = $2 OR professional_id = $2)`,
      [appointmentId, req.session.usuario.id],
    );

    if (agendamento.rowCount === 0) {
      return res
        .status(404)
        .json({ mensagem: "Agendamento não encontrado para esta conta." });
    }

    const outroUsuario =
      req.session.usuario.role === "cliente"
        ? agendamento.rows[0].professional_id
        : agendamento.rows[0].client_id;

    const resultado = await pool.query(
      `INSERT INTO support_reports
                (reporter_id, reported_user_id, appointment_id, category, description)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id, status, created_at`,
      [
        req.session.usuario.id,
        outroUsuario,
        appointmentId,
        category,
        description,
      ],
    );

    try {
      const administradores = await pool.query(
        `SELECT id FROM users WHERE role = 'admin' AND account_active = TRUE`,
      );

      administradores.rows.forEach((administrador) => {
        criarNotificacao(
          administrador.id,
          "Nova denúncia recebida",
          `Uma comunicação de suporte foi registrada com o protocolo #${resultado.rows[0].id}.`,
          "suporte",
          resultado.rows[0].id,
        ).catch((error) => console.error("Erro ao notificar suporte:", error));
      });
    } catch (error) {
      console.error("Erro ao localizar administradores para notificar:", error);
    }

    res
      .status(201)
      .json({
        mensagem:
          "Sua comunicação foi registrada. O suporte poderá analisar o caso.",
        denuncia: resultado.rows[0],
      });
  } catch (error) {
    console.error("Erro ao registrar denúncia:", error);
    res
      .status(500)
      .json({ mensagem: "Não foi possível registrar sua comunicação." });
  }
}

async function listarDenuncias(req, res) {
  try {
    const resultado = await pool.query(
      `SELECT
                sr.id, sr.category, sr.description, sr.status, sr.created_at,
                sr.appointment_id,
                CASE WHEN sr.reporter_id = $1 THEN reported.name ELSE reporter.name END AS outra_parte
             FROM support_reports sr
             INNER JOIN users reporter ON reporter.id = sr.reporter_id
             INNER JOIN users reported ON reported.id = sr.reported_user_id
             WHERE sr.reporter_id = $1
             ORDER BY sr.created_at DESC`,
      [req.session.usuario.id],
    );
    res.json({ denuncias: resultado.rows });
  } catch (error) {
    console.error("Erro ao listar comunicações:", error);
    res
      .status(500)
      .json({ mensagem: "Não foi possível carregar suas comunicações." });
  }
}

async function listarDenunciasAdmin(req, res) {
  try {
    const resultado = await pool.query(
      `SELECT
                sr.id, sr.category, sr.description, sr.status, sr.created_at,
                sr.appointment_id,
                reporter.name AS denunciante,
                reported.name AS pessoa_reportada
             FROM support_reports sr
             INNER JOIN users reporter ON reporter.id = sr.reporter_id
             INNER JOIN users reported ON reported.id = sr.reported_user_id
             ORDER BY sr.created_at DESC`,
    );
    res.json({ denuncias: resultado.rows });
  } catch (error) {
    console.error("Erro ao listar denúncias para administração:", error);
    res
      .status(500)
      .json({ mensagem: "Não foi possível carregar as denúncias." });
  }
}

async function atualizarStatusDenuncia(req, res) {
  const status = String(req.body.status || "");
  if (!["aberta", "em_analise", "resolvida"].includes(status)) {
    return res.status(400).json({ mensagem: "Status de denúncia inválido." });
  }

  try {
    const resultado = await pool.query(
      `UPDATE support_reports
             SET status = $1, updated_at = CURRENT_TIMESTAMP
             WHERE id = $2
             RETURNING id, reporter_id, reported_user_id`,
      [status, req.params.id],
    );

    if (resultado.rowCount === 0) {
      return res.status(404).json({ mensagem: "Denúncia não encontrada." });
    }

    criarNotificacao(
      resultado.rows[0].reporter_id,
      "Atualização da comunicação de suporte",
      `O protocolo #${resultado.rows[0].id} foi atualizado para: ${status.replace("_", " ")}.`,
      "suporte",
      resultado.rows[0].id,
    ).catch((error) =>
      console.error("Erro ao notificar atualização de suporte:", error),
    );

    res.json({ mensagem: "Status da denúncia atualizado." });
  } catch (error) {
    console.error("Erro ao atualizar denúncia:", error);
    res
      .status(500)
      .json({ mensagem: "Não foi possível atualizar o status da denúncia." });
  }
}

module.exports = {
  registrarDenuncia,
  listarDenuncias,
  listarDenunciasAdmin,
  atualizarStatusDenuncia,
};
