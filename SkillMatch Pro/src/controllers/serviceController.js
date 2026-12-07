const pool = require("../config/database");

async function cadastrarServico(req, res) {
  const { category_id, title, description, price, duration_minutes } = req.body;

  const valor = Number(price);
  const duracao = Number(duration_minutes);

  if (
    !category_id ||
    !title ||
    !Number.isFinite(valor) ||
    valor < 0 ||
    !Number.isInteger(duracao) ||
    duracao <= 0 ||
    duracao > 1440
  ) {
    return res.status(400).json({
      mensagem: "Preencha os campos obrigatórios corretamente.",
    });
  }

  try {
    const resultado = await pool.query(
      `INSERT INTO services
            (professional_id, category_id, title, description, price, duration_minutes)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
      [req.session.usuario.id, category_id, title, description, valor, duracao],
    );

    res.status(201).json({
      mensagem: "Serviço cadastrado com sucesso!",
      servico: resultado.rows[0],
    });
  } catch (error) {
    console.error("Erro ao cadastrar serviço:", error);
    res.status(500).json({
      mensagem: "Erro ao cadastrar serviço.",
    });
  }
}

async function listarMeusServicos(req, res) {
  try {
    const resultado = await pool.query(
      `SELECT
                services.id,
                services.title,
                services.description,
                services.price,
                services.category_id,
                services.duration_minutes,
                categories.name AS category
             FROM services
             INNER JOIN categories
                ON services.category_id = categories.id
             WHERE services.professional_id = $1
             ORDER BY services.id DESC`,
      [req.session.usuario.id],
    );

    res.json({ servicos: resultado.rows });
  } catch (error) {
    console.error("Erro ao listar serviços:", error);
    res.status(500).json({
      mensagem: "Erro ao buscar serviços.",
    });
  }
}

async function listarCategorias(req, res) {
  try {
    const resultado = await pool.query(
      "SELECT id, name FROM categories ORDER BY name",
    );

    res.json({ categorias: resultado.rows });
  } catch (error) {
    console.error("Erro ao listar categorias:", error);
    res.status(500).json({
      mensagem: "Erro ao buscar categorias.",
    });
  }
}

async function editarServico(req, res) {
  const { id } = req.params;
  const { category_id, title, description, price, duration_minutes } = req.body;

  const valor = Number(price);
  const duracao = Number(duration_minutes);

  if (
    !category_id ||
    !title ||
    !Number.isFinite(valor) ||
    valor < 0 ||
    !Number.isInteger(duracao) ||
    duracao <= 0 ||
    duracao > 1440
  ) {
    return res.status(400).json({
      mensagem: "Preencha os campos obrigatórios corretamente.",
    });
  }

  try {
    const resultado = await pool.query(
      `UPDATE services
             SET category_id = $1,
                 title = $2,
                 description = $3,
                 price = $4,
                 duration_minutes = $5
             WHERE id = $6
             AND professional_id = $7
             RETURNING *`,
      [
        category_id,
        title,
        description,
        valor,
        duracao,
        id,
        req.session.usuario.id,
      ],
    );

    if (resultado.rowCount === 0) {
      return res.status(404).json({
        mensagem: "Serviço não encontrado.",
      });
    }

    res.json({
      mensagem: "Serviço atualizado com sucesso!",
      servico: resultado.rows[0],
    });
  } catch (error) {
    console.error("Erro ao editar serviço:", error);
    res.status(500).json({
      mensagem: "Erro ao atualizar serviço.",
    });
  }
}

async function excluirServico(req, res) {
  const { id } = req.params;

  try {
    const resultado = await pool.query(
      `DELETE FROM services
             WHERE id = $1 AND professional_id = $2
             RETURNING id`,
      [id, req.session.usuario.id],
    );

    if (resultado.rowCount === 0) {
      return res.status(404).json({
        mensagem: "Serviço não encontrado.",
      });
    }

    res.json({
      mensagem: "Serviço excluído com sucesso!",
    });
  } catch (error) {
    console.error("Erro ao excluir serviço:", error);
    res.status(500).json({
      mensagem: "Erro ao excluir serviço.",
    });
  }
}

async function listarCatalogo(req, res) {
  try {
    const resultado = await pool.query(
      `SELECT
                services.id,
                services.professional_id,
                services.title,
                services.description,
                services.price,
                services.category_id,
                services.duration_minutes,
                categories.name AS category,
                users.name AS professional
             FROM services
             INNER JOIN categories
                ON services.category_id = categories.id
             INNER JOIN users
                ON services.professional_id = users.id
             WHERE users.account_active = TRUE
             ORDER BY services.id DESC`,
    );

    res.json({ servicos: resultado.rows });
  } catch (error) {
    console.error("Erro ao listar catálogo:", error);
    res.status(500).json({
      mensagem: "Erro ao buscar serviços disponíveis.",
    });
  }
}

module.exports = {
  cadastrarServico,
  listarMeusServicos,
  listarCategorias,
  editarServico,
  excluirServico,
  listarCatalogo,
};
