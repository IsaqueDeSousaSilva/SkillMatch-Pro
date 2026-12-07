const pool = require("../config/database");

async function buscarPerfil(req, res) {
  try {
    const resultado = await pool.query(
      `SELECT
                users.name,
                users.phone,
                users.city,
                professional_profiles.description,
                professional_profiles.experience_years,
                professional_profiles.portfolio_url
             FROM users
             LEFT JOIN professional_profiles
                ON users.id = professional_profiles.user_id
             WHERE users.id = $1
             AND users.role = 'profissional'
             AND users.account_active = TRUE`,
      [req.session.usuario.id],
    );

    if (resultado.rowCount === 0) {
      return res.status(404).json({
        mensagem: "Perfil profissional não encontrado.",
      });
    }

    res.json({ perfil: resultado.rows[0] });
  } catch (error) {
    console.error("Erro ao buscar perfil:", error);

    res.status(500).json({
      mensagem: "Erro ao buscar perfil profissional.",
    });
  }
}

async function atualizarPerfil(req, res) {
  const { phone, city, description, experience_years, portfolio_url } =
    req.body;

  const anosExperiencia = Number(experience_years);
  const telefone = String(phone || "").trim();
  const cidade = String(city || "").trim();
  const descricaoTexto = String(description || "").trim();
  const portfolio = String(portfolio_url || "").trim();

  if (
    telefone.length > 20 ||
    cidade.length > 100 ||
    descricaoTexto.length > 5000
  ) {
    return res
      .status(400)
      .json({
        mensagem: "Confira o tamanho do nome, telefone, cidade ou descrição.",
      });
  }

  if (portfolio) {
    try {
      const url = new URL(portfolio);
      if (
        !["http:", "https:"].includes(url.protocol) ||
        portfolio.length > 255
      ) {
        return res
          .status(400)
          .json({
            mensagem: "Informe um link de portfólio válido com http ou https.",
          });
      }
    } catch (error) {
      return res
        .status(400)
        .json({ mensagem: "Informe um link de portfólio válido." });
    }
  }

  if (!Number.isInteger(anosExperiencia) || anosExperiencia < 0) {
    return res.status(400).json({
      mensagem: "Informe uma quantidade válida de anos de experiência.",
    });
  }

  const conexao = await pool.connect();

  try {
    await conexao.query("BEGIN");

    await conexao.query(
      `UPDATE users
             SET phone = $1, city = $2
             WHERE id = $3 AND role = 'profissional'`,
      [telefone || null, cidade || null, req.session.usuario.id],
    );

    const perfilExistente = await conexao.query(
      `SELECT id
             FROM professional_profiles
             WHERE user_id = $1
             FOR UPDATE`,
      [req.session.usuario.id],
    );

    if (perfilExistente.rowCount > 0) {
      await conexao.query(
        `UPDATE professional_profiles
                 SET description = $1,
                     experience_years = $2,
                     portfolio_url = $3
                 WHERE user_id = $4`,
        [
          descricaoTexto || null,
          anosExperiencia,
          portfolio || null,
          req.session.usuario.id,
        ],
      );
    } else {
      await conexao.query(
        `INSERT INTO professional_profiles
                    (user_id, description, experience_years, portfolio_url)
                 VALUES ($1, $2, $3, $4)`,
        [
          req.session.usuario.id,
          descricaoTexto || null,
          anosExperiencia,
          portfolio || null,
        ],
      );
    }

    await conexao.query("COMMIT");

    res.json({
      mensagem: "Perfil atualizado com sucesso!",
    });
  } catch (error) {
    await conexao.query("ROLLBACK");

    console.error("Erro ao atualizar perfil:", error);

    res.status(500).json({
      mensagem: "Erro ao atualizar perfil profissional.",
    });
  } finally {
    conexao.release();
  }
}

module.exports = {
  buscarPerfil,
  atualizarPerfil,
};

async function buscarPerfilPublico(req, res) {
  try {
    const resultado = await pool.query(
      `SELECT
                users.id,
                users.name,
                users.city,
                professional_profiles.description,
                professional_profiles.experience_years,
                professional_profiles.portfolio_url
             FROM users
             LEFT JOIN professional_profiles
                ON users.id = professional_profiles.user_id
             WHERE users.id = $1
             AND users.role = 'profissional'
             AND users.account_active = TRUE`,
      [req.params.id],
    );

    if (resultado.rowCount === 0) {
      return res.status(404).json({
        mensagem: "Profissional não encontrado.",
      });
    }

    res.json({ perfil: resultado.rows[0] });
  } catch (error) {
    console.error("Erro ao buscar perfil público:", error);

    res.status(500).json({
      mensagem: "Erro ao consultar perfil profissional.",
    });
  }
}
module.exports = {
  buscarPerfil,
  atualizarPerfil,
  buscarPerfilPublico,
};
