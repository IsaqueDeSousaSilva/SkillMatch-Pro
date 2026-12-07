const pool = require("../config/database");

async function criarNotificacao(
  userId,
  title,
  message,
  type = "sistema",
  referenceId = null,
) {
  if (!userId) return;

  await pool.query(
    `INSERT INTO notifications (user_id, title, message, type, reference_id)
         VALUES ($1, $2, $3, $4, $5)`,
    [userId, title, message, type, referenceId],
  );
}

module.exports = { criarNotificacao };
