const pool = require("../config/database");

async function listarNotificacoes(req, res) {
  try {
    const resultado = await pool.query(
      `SELECT id, title, message, type, reference_id, is_read, created_at
             FROM notifications
             WHERE user_id = $1
             ORDER BY created_at DESC
             LIMIT 60`,
      [req.session.usuario.id],
    );

    const naoLidas = resultado.rows.filter((item) => !item.is_read).length;
    res.json({ notificacoes: resultado.rows, naoLidas });
  } catch (error) {
    console.error("Erro ao listar notificações:", error);
    res
      .status(500)
      .json({ mensagem: "Não foi possível carregar as notificações." });
  }
}

async function marcarComoLida(req, res) {
  try {
    const resultado = await pool.query(
      `UPDATE notifications
             SET is_read = TRUE
             WHERE id = $1 AND user_id = $2
             RETURNING id`,
      [req.params.id, req.session.usuario.id],
    );

    if (resultado.rowCount === 0) {
      return res.status(404).json({ mensagem: "Notificação não encontrada." });
    }

    res.json({ mensagem: "Notificação marcada como lida." });
  } catch (error) {
    console.error("Erro ao atualizar notificação:", error);
    res
      .status(500)
      .json({ mensagem: "Não foi possível atualizar a notificação." });
  }
}

async function marcarTodasComoLidas(req, res) {
  try {
    await pool.query(
      `UPDATE notifications SET is_read = TRUE WHERE user_id = $1 AND is_read = FALSE`,
      [req.session.usuario.id],
    );
    res.json({ mensagem: "Todas as notificações foram marcadas como lidas." });
  } catch (error) {
    console.error("Erro ao atualizar notificações:", error);
    res
      .status(500)
      .json({ mensagem: "Não foi possível atualizar as notificações." });
  }
}

module.exports = { listarNotificacoes, marcarComoLida, marcarTodasComoLidas };
