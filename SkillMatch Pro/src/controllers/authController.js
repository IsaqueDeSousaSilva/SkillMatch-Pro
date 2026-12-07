const pool = require("../config/database");
const bcrypt = require("bcryptjs");

async function cadastrar(req, res) {
  try {
    const { name, email, password, phone, city, role } = req.body;

    const nome = String(name || "").trim();
    const emailNormalizado = String(email || "")
      .trim()
      .toLowerCase();
    const senha = String(password || "");
    const telefone = String(phone || "").trim();
    const cidade = String(city || "").trim();

    if (!nome || !emailNormalizado || !senha || !role) {
      return res.status(400).json({
        mensagem: "Preencha todos os campos obrigatórios.",
      });
    }

    if (!["cliente", "profissional"].includes(role)) {
      return res.status(400).json({
        mensagem: "Tipo de usuário inválido.",
      });
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado) ||
      nome.length > 100 ||
      emailNormalizado.length > 150
    ) {
      return res
        .status(400)
        .json({ mensagem: "Informe um nome e um e-mail válidos." });
    }

    if (senha.length < 8 || senha.length > 100) {
      return res.status(400).json({
        mensagem: "A senha deve ter entre 8 e 100 caracteres.",
      });
    }

    if (telefone.length > 20 || cidade.length > 100) {
      return res.status(400).json({
        mensagem: "Verifique o tamanho do telefone ou da cidade informados.",
      });
    }

    const passwordHash = await bcrypt.hash(senha, 12);

    const resultado = await pool.query(
      `INSERT INTO users (name, email, password_hash, phone, city, role)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING id, name, email, phone, city, role`,
      [
        nome,
        emailNormalizado,
        passwordHash,
        telefone || null,
        cidade || null,
        role,
      ],
    );

    const usuario = resultado.rows[0];

    if (role === "profissional") {
      await pool.query(
        `INSERT INTO professional_profiles (user_id)
                 VALUES ($1)`,
        [usuario.id],
      );
    }

    return res.status(201).json({
      mensagem: "Cadastro realizado com sucesso!",
      usuario,
    });
  } catch (error) {
    console.error("Erro no cadastro:", error);

    if (error.code === "23505") {
      return res.status(409).json({
        mensagem: "Este e-mail já está cadastrado.",
      });
    }

    return res.status(500).json({
      mensagem: "Erro interno ao realizar cadastro.",
    });
  }
}

async function login(req, res) {
  try {
    const { email } = req.body;
    const password = String(req.body.password || "");

    if (!email || !password) {
      return res.status(400).json({
        mensagem: "Informe o e-mail e a senha.",
      });
    }

    const resultado = await pool.query(
      "SELECT * FROM users WHERE email = $1 AND account_active = TRUE",
      [String(email).trim().toLowerCase()],
    );

    if (resultado.rows.length === 0) {
      return res.status(401).json({
        mensagem: "E-mail ou senha incorretos.",
      });
    }

    const usuario = resultado.rows[0];

    const senhaCorreta = await bcrypt.compare(password, usuario.password_hash);

    if (!senhaCorreta) {
      return res.status(401).json({
        mensagem: "E-mail ou senha incorretos.",
      });
    }

    await new Promise((resolve, reject) => {
      req.session.regenerate((error) => {
        if (error) reject(error);
        else resolve();
      });
    });

    req.session.usuario = {
      id: usuario.id,
      name: usuario.name,
      email: usuario.email,
      role: usuario.role,
    };

    await new Promise((resolve, reject) => {
      req.session.save((error) => {
        if (error) reject(error);
        else resolve();
      });
    });

    return res.status(200).json({
      mensagem: "Login realizado com sucesso!",
      usuario: req.session.usuario,
    });
  } catch (error) {
    console.error("Erro no login:", error);

    return res.status(500).json({
      mensagem: "Erro interno ao realizar login.",
    });
  }
}

async function verificarSessao(req, res) {
  if (!req.session.usuario) {
    return res.status(401).json({ mensagem: "Usuário não autenticado." });
  }

  try {
    const ativo = await pool.query(
      "SELECT account_active FROM users WHERE id = $1",
      [req.session.usuario.id],
    );

    if (ativo.rowCount === 0 || !ativo.rows[0].account_active) {
      req.session.destroy(() => {});
      return res.status(401).json({ mensagem: "Esta conta foi desativada." });
    }

    return res.status(200).json({
      mensagem: "Sessão ativa!",
      usuario: req.session.usuario,
    });
  } catch (error) {
    console.error("Erro ao verificar sessão:", error);
    return res
      .status(500)
      .json({ mensagem: "Não foi possível validar a sessão." });
  }
}

function logout(req, res) {
  req.session.destroy((error) => {
    if (error) {
      console.error("Erro ao encerrar sessão:", error);

      return res.status(500).json({
        mensagem: "Erro ao encerrar sessão.",
      });
    }

    res.clearCookie("connect.sid");

    return res.status(200).json({
      mensagem: "Logout realizado com sucesso!",
    });
  });
}

module.exports = {
  cadastrar,
  login,
  verificarSessao,
  logout,
};
