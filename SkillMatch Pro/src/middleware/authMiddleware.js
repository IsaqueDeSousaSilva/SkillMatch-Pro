const pool = require("../config/database");

async function verificarAutenticacao(req, res, next) {
  if (!req.session.usuario) {
    return res.status(401).json({
      mensagem: "Você precisa estar autenticado.",
    });
  }

  try {
    const resultado = await pool.query(
      "SELECT account_active FROM users WHERE id = $1",
      [req.session.usuario.id],
    );

    if (resultado.rowCount === 0 || !resultado.rows[0].account_active) {
      req.session.destroy(() => {});
      return res.status(401).json({ mensagem: "Esta conta foi desativada." });
    }

    next();
  } catch (error) {
    console.error("Erro ao validar autenticação:", error);
    res.status(500).json({ mensagem: "Não foi possível validar sua sessão." });
  }
}

function verificarPermissao(...rolesPermitidas) {
  return (req, res, next) => {
    if (!req.session.usuario) {
      return res.status(401).json({
        mensagem: "Você precisa estar autenticado.",
      });
    }

    if (!rolesPermitidas.includes(req.session.usuario.role)) {
      return res.status(403).json({
        mensagem: "Você não tem permissão para acessar esta funcionalidade.",
      });
    }

    next();
  };
}

module.exports = {
  verificarAutenticacao,
  verificarPermissao,
};
