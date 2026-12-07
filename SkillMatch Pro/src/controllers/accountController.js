const pool = require("../config/database");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

async function buscarDadosConta(req, res) {
  try {
    const resultado = await pool.query(
      `SELECT id, name, email, phone, city, role
             FROM users
             WHERE id = $1 AND account_active = TRUE`,
      [req.session.usuario.id],
    );

    if (resultado.rowCount === 0) {
      return res.status(404).json({ mensagem: "Conta não encontrada." });
    }

    res.json({ conta: resultado.rows[0] });
  } catch (error) {
    console.error("Erro ao buscar dados da conta:", error);
    res
      .status(500)
      .json({ mensagem: "Não foi possível carregar os dados da conta." });
  }
}

async function atualizarDadosConta(req, res) {
  const name = null;
  const email = String(req.body.email || "")
    .trim()
    .toLowerCase();
  const phone = String(req.body.phone || "").trim();
  const city = String(req.body.city || "").trim();

  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (
    !emailValido ||
    email.length > 150 ||
    phone.length > 20 ||
    city.length > 100
  ) {
    return res
      .status(400)
      .json({
        mensagem: "Confira o nome, o e-mail, o telefone e a cidade informados.",
      });
  }

  try {
    const resultado = await pool.query(
      `UPDATE users
             SET email = $1, phone = $2, city = $3
             WHERE id = $4 AND account_active = TRUE
             RETURNING id, name, email, phone, city, role`,
      [email, phone || null, city || null, req.session.usuario.id],
    );

    if (resultado.rowCount === 0) {
      return res
        .status(404)
        .json({ mensagem: "Conta não encontrada ou desativada." });
    }

    req.session.usuario.name = resultado.rows[0].name;
    req.session.usuario.email = resultado.rows[0].email;
    res.json({
      mensagem: "Dados da conta atualizados com sucesso.",
      usuario: resultado.rows[0],
    });
  } catch (error) {
    if (error.code === "23505") {
      return res
        .status(409)
        .json({ mensagem: "Este e-mail já está em uso por outra conta." });
    }
    console.error("Erro ao atualizar dados da conta:", error);
    res
      .status(500)
      .json({ mensagem: "Não foi possível atualizar os dados da conta." });
  }
}

async function alterarSenha(req, res) {
  const senhaAtual = String(req.body.senhaAtual || "");
  const novaSenha = String(req.body.novaSenha || "");

  if (!senhaAtual || novaSenha.length < 8 || novaSenha.length > 100) {
    return res
      .status(400)
      .json({
        mensagem:
          "Informe a senha atual e uma nova senha com pelo menos 8 caracteres.",
      });
  }

  try {
    const resultado = await pool.query(
      `SELECT password_hash FROM users WHERE id = $1 AND account_active = TRUE`,
      [req.session.usuario.id],
    );

    if (resultado.rowCount === 0) {
      return res.status(404).json({ mensagem: "Conta não encontrada." });
    }

    const senhaCorreta = await bcrypt.compare(
      senhaAtual,
      resultado.rows[0].password_hash,
    );
    if (!senhaCorreta) {
      return res
        .status(401)
        .json({ mensagem: "A senha atual está incorreta." });
    }

    const passwordHash = await bcrypt.hash(novaSenha, 12);
    await pool.query(`UPDATE users SET password_hash = $1 WHERE id = $2`, [
      passwordHash,
      req.session.usuario.id,
    ]);

    res.json({ mensagem: "Senha alterada com sucesso." });
  } catch (error) {
    console.error("Erro ao alterar senha:", error);
    res.status(500).json({ mensagem: "Não foi possível alterar a senha." });
  }
}

async function desativarConta(req, res) {
  const senha = String(req.body.senha || "");
  if (!senha) {
    return res
      .status(400)
      .json({ mensagem: "Informe sua senha para confirmar a desativação." });
  }

  try {
    const resultado = await pool.query(
      `SELECT password_hash FROM users WHERE id = $1 AND account_active = TRUE`,
      [req.session.usuario.id],
    );

    if (resultado.rowCount === 0) {
      return res
        .status(404)
        .json({ mensagem: "Conta não encontrada ou já desativada." });
    }

    const senhaCorreta = await bcrypt.compare(
      senha,
      resultado.rows[0].password_hash,
    );
    if (!senhaCorreta) {
      return res
        .status(401)
        .json({ mensagem: "Senha incorreta. A conta não foi desativada." });
    }

    const emailDesativado = `conta_desativada_${req.session.usuario.id}_${Date.now()}@skillmatch.invalid`;
    await pool.query(
      `UPDATE users
             SET account_active = FALSE,
                 name = 'Conta desativada',
                 email = $1,
                 password_hash = $2,
                 phone = NULL,
                 city = NULL
             WHERE id = $3`,
      [
        emailDesativado,
        await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 12),
        req.session.usuario.id,
      ],
    );

    req.session.destroy((error) => {
      if (error) {
        console.error("Erro ao encerrar sessão após desativação:", error);
        return res
          .status(500)
          .json({
            mensagem:
              "A conta foi desativada, mas não foi possível encerrar a sessão automaticamente.",
          });
      }
      res.clearCookie("connect.sid");
      return res.json({
        mensagem:
          "Conta desativada. Seus registros de agendamentos e pagamentos foram preservados para manter o histórico das transações.",
      });
    });
  } catch (error) {
    console.error("Erro ao desativar conta:", error);
    res.status(500).json({ mensagem: "Não foi possível desativar sua conta." });
  }
}

module.exports = {
  buscarDadosConta,
  atualizarDadosConta,
  alterarSenha,
  desativarConta,
};
