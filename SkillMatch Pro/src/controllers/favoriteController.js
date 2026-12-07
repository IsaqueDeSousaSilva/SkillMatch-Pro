const pool = require("../config/database");

async function listarFavoritos(req, res) {
  try {
    const resultado = await pool.query(
      `SELECT
                u.id,
                u.name,
                u.city,
                pp.description,
                pp.experience_years,
                COALESCE(AVG(r.rating), 0)::NUMERIC(3,2) AS average_rating,
                COUNT(r.id)::INTEGER AS total_reviews
             FROM user_favorites f
             INNER JOIN users u ON u.id = f.professional_id
             LEFT JOIN professional_profiles pp ON pp.user_id = u.id
             LEFT JOIN reviews r ON r.professional_id = u.id
             WHERE f.client_id = $1
             AND u.account_active = TRUE
             GROUP BY u.id, u.name, u.city, pp.description, pp.experience_years
             ORDER BY u.name`,
      [req.session.usuario.id],
    );

    res.json({ favoritos: resultado.rows });
  } catch (error) {
    console.error("Erro ao listar favoritos:", error);
    res
      .status(500)
      .json({ mensagem: "Não foi possível carregar seus favoritos." });
  }
}

async function adicionarFavorito(req, res) {
  const professionalId = Number(req.params.professionalId);

  if (
    !Number.isInteger(professionalId) ||
    professionalId <= 0 ||
    professionalId === req.session.usuario.id
  ) {
    return res.status(400).json({ mensagem: "Profissional inválido." });
  }

  try {
    const profissional = await pool.query(
      `SELECT id FROM users
             WHERE id = $1 AND role = 'profissional' AND account_active = TRUE`,
      [professionalId],
    );

    if (profissional.rowCount === 0) {
      return res.status(404).json({ mensagem: "Profissional não encontrado." });
    }

    await pool.query(
      `INSERT INTO user_favorites (client_id, professional_id)
             VALUES ($1, $2)
             ON CONFLICT (client_id, professional_id) DO NOTHING`,
      [req.session.usuario.id, professionalId],
    );

    res
      .status(201)
      .json({ mensagem: "Profissional adicionado aos favoritos." });
  } catch (error) {
    console.error("Erro ao favoritar profissional:", error);
    res
      .status(500)
      .json({ mensagem: "Não foi possível adicionar o favorito." });
  }
}

async function removerFavorito(req, res) {
  const professionalId = Number(req.params.professionalId);

  try {
    const resultado = await pool.query(
      `DELETE FROM user_favorites
             WHERE client_id = $1 AND professional_id = $2
             RETURNING professional_id`,
      [req.session.usuario.id, professionalId],
    );

    res.json({
      mensagem: resultado.rowCount
        ? "Profissional removido dos favoritos."
        : "Este profissional não está nos seus favoritos.",
    });
  } catch (error) {
    console.error("Erro ao remover favorito:", error);
    res.status(500).json({ mensagem: "Não foi possível remover o favorito." });
  }
}

module.exports = { listarFavoritos, adicionarFavorito, removerFavorito };
