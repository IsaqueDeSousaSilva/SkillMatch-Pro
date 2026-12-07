const pool = require("../config/database");
const { criarNotificacao } = require("../utils/notifications");

async function listarConversas(req, res) {
  try {
    const resultado = await pool.query(
      `SELECT c.id, u.id AS other_user_id, u.name AS other_user_name, c.updated_at,
            (SELECT message FROM chat_messages m WHERE m.conversation_id = c.id ORDER BY m.created_at DESC LIMIT 1) AS last_message
            FROM chat_conversations c
            JOIN users u ON u.id = CASE WHEN c.client_id = $1 THEN c.professional_id ELSE c.client_id END
            WHERE c.client_id = $1 OR c.professional_id = $1 ORDER BY c.updated_at DESC`,
      [req.session.usuario.id],
    );
    res.json({ conversas: resultado.rows });
  } catch (error) {
    console.error("Erro ao listar conversas:", error);
    res
      .status(500)
      .json({ mensagem: "Não foi possível carregar as conversas." });
  }
}

async function criarConversa(req, res) {
  const outroId = Number(req.body.professional_id);
  if (
    !Number.isInteger(outroId) ||
    outroId <= 0 ||
    outroId === req.session.usuario.id
  )
    return res.status(400).json({ mensagem: "Profissional inválido." });
  try {
    const profissional = await pool.query(
      "SELECT id FROM users WHERE id = $1 AND role = 'profissional' AND account_active = TRUE",
      [outroId],
    );
    if (!profissional.rowCount)
      return res.status(404).json({ mensagem: "Profissional não encontrado." });
    const clienteId =
      req.session.usuario.role === "cliente" ? req.session.usuario.id : outroId;
    const profissionalId =
      req.session.usuario.role === "profissional"
        ? req.session.usuario.id
        : outroId;
    if (req.session.usuario.role === "admin")
      return res
        .status(403)
        .json({ mensagem: "Administradores não participam de conversas." });
    const resultado = await pool.query(
      `INSERT INTO chat_conversations (client_id, professional_id) VALUES ($1, $2)
            ON CONFLICT (client_id, professional_id) DO UPDATE SET updated_at = CURRENT_TIMESTAMP RETURNING id`,
      [clienteId, profissionalId],
    );
    res.status(201).json({ conversa_id: resultado.rows[0].id });
  } catch (error) {
    console.error("Erro ao criar conversa:", error);
    res.status(500).json({ mensagem: "Não foi possível iniciar a conversa." });
  }
}

async function listarMensagens(req, res) {
  try {
    const acesso = await pool.query(
      "SELECT id FROM chat_conversations WHERE id = $1 AND (client_id = $2 OR professional_id = $2)",
      [req.params.id, req.session.usuario.id],
    );
    if (!acesso.rowCount)
      return res.status(404).json({ mensagem: "Conversa não encontrada." });
    const resultado = await pool.query(
      `SELECT m.id, m.sender_id, u.name AS sender_name, m.message, m.created_at,
            encode(u.profile_photo, 'base64') AS sender_photo, u.profile_photo_mime AS sender_photo_mime
            FROM chat_messages m JOIN users u ON u.id = m.sender_id WHERE m.conversation_id = $1 ORDER BY m.created_at`,
      [req.params.id],
    );
    res.json({ mensagens: resultado.rows });
  } catch (error) {
    console.error("Erro ao listar mensagens:", error);
    res
      .status(500)
      .json({ mensagem: "Não foi possível carregar as mensagens." });
  }
}

async function enviarMensagem(req, res) {
  const mensagem = String(req.body.message || "").trim();
  if (!mensagem || mensagem.length > 2000)
    return res
      .status(400)
      .json({ mensagem: "A mensagem deve ter entre 1 e 2000 caracteres." });
  try {
    const conversa = await pool.query(
      "SELECT id, client_id, professional_id FROM chat_conversations WHERE id = $1 AND (client_id = $2 OR professional_id = $2)",
      [req.params.id, req.session.usuario.id],
    );
    if (!conversa.rowCount)
      return res.status(404).json({ mensagem: "Conversa não encontrada." });
    const resultado = await pool.query(
      "INSERT INTO chat_messages (conversation_id, sender_id, message) VALUES ($1, $2, $3) RETURNING id, sender_id, message, created_at",
      [req.params.id, req.session.usuario.id, mensagem],
    );
    await pool.query(
      "UPDATE chat_conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = $1",
      [req.params.id],
    );
    const destinatario =
      conversa.rows[0].client_id === req.session.usuario.id
        ? conversa.rows[0].professional_id
        : conversa.rows[0].client_id;
    criarNotificacao(
      destinatario,
      "Nova mensagem",
      `${req.session.usuario.name} enviou uma mensagem.`,
      "chat",
      Number(req.params.id),
    ).catch((error) => console.error("Erro ao notificar mensagem:", error));
    res.status(201).json({ mensagem: resultado.rows[0] });
  } catch (error) {
    console.error("Erro ao enviar mensagem:", error);
    res.status(500).json({ mensagem: "Não foi possível enviar a mensagem." });
  }
}

module.exports = {
  listarConversas,
  criarConversa,
  listarMensagens,
  enviarMensagem,
};
