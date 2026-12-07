const pool = require("../config/database");

function decodificarImagem(valor) {
  if (typeof valor !== "string") return null;
  const correspondencia = valor.match(
    /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/,
  );
  if (!correspondencia) return null;
  const buffer = Buffer.from(correspondencia[2], "base64");
  if (!buffer.length || buffer.length > 4 * 1024 * 1024) return null;
  return { buffer, mime: correspondencia[1] };
}

async function statusFotoPerfil(req, res) {
  try {
    const resultado = await pool.query(
      "SELECT profile_photo IS NOT NULL AS possui_foto FROM users WHERE id = $1 AND account_active = TRUE",
      [req.session.usuario.id],
    );
    if (!resultado.rowCount)
      return res.status(404).json({ mensagem: "Conta não encontrada." });
    res.json({ possui_foto: resultado.rows[0].possui_foto });
  } catch (error) {
    console.error("Erro ao verificar foto de perfil:", error);
    res
      .status(500)
      .json({ mensagem: "Não foi possível verificar a foto de perfil." });
  }
}

async function salvarFotoPerfil(req, res) {
  const imagem = decodificarImagem(req.body.imagem);
  if (!imagem)
    return res
      .status(400)
      .json({ mensagem: "Envie uma imagem JPG, PNG ou WebP de até 4 MB." });
  try {
    await pool.query(
      "UPDATE users SET profile_photo = $1, profile_photo_mime = $2 WHERE id = $3",
      [imagem.buffer, imagem.mime, req.session.usuario.id],
    );
    res.json({ mensagem: "Foto de perfil atualizada." });
  } catch (error) {
    console.error("Erro ao salvar foto de perfil:", error);
    res
      .status(500)
      .json({ mensagem: "Não foi possível salvar a foto de perfil." });
  }
}

async function buscarFotoPerfil(req, res) {
  try {
    const resultado = await pool.query(
      "SELECT profile_photo, profile_photo_mime FROM users WHERE id = $1 AND account_active = TRUE",
      [req.params.id],
    );
    if (!resultado.rowCount || !resultado.rows[0].profile_photo)
      return res.status(404).end();
    res.set("Content-Type", resultado.rows[0].profile_photo_mime);
    res.set("Cache-Control", "private, max-age=300");
    res.send(resultado.rows[0].profile_photo);
  } catch (error) {
    console.error("Erro ao buscar foto:", error);
    res.status(500).end();
  }
}

async function listarPortfolio(req, res) {
  try {
    const resultado = await pool.query(
      `SELECT id, caption, mime_type, encode(photo, 'base64') AS image_data, created_at FROM professional_portfolio WHERE professional_id = $1 ORDER BY created_at DESC`,
      [req.params.id || req.session.usuario.id],
    );
    res.json({ itens: resultado.rows });
  } catch (error) {
    console.error("Erro ao listar portfólio:", error);
    res
      .status(500)
      .json({ mensagem: "Não foi possível carregar o portfólio." });
  }
}

async function adicionarPortfolio(req, res) {
  const imagem = decodificarImagem(req.body.imagem);
  const legenda = String(req.body.caption || "").trim();
  if (!imagem)
    return res
      .status(400)
      .json({ mensagem: "Envie uma imagem JPG, PNG ou WebP de até 4 MB." });
  if (legenda.length > 180)
    return res
      .status(400)
      .json({ mensagem: "A legenda deve ter no máximo 180 caracteres." });
  try {
    const quantidade = await pool.query(
      "SELECT COUNT(*)::int AS total FROM professional_portfolio WHERE professional_id = $1",
      [req.session.usuario.id],
    );
    if (quantidade.rows[0].total >= 30)
      return res
        .status(400)
        .json({ mensagem: "O portfólio permite até 30 imagens." });
    const resultado = await pool.query(
      `INSERT INTO professional_portfolio (professional_id, photo, mime_type, caption) VALUES ($1, $2, $3, $4) RETURNING id`,
      [req.session.usuario.id, imagem.buffer, imagem.mime, legenda || null],
    );
    res
      .status(201)
      .json({
        mensagem: "Foto adicionada ao portfólio.",
        id: resultado.rows[0].id,
      });
  } catch (error) {
    console.error("Erro ao adicionar portfólio:", error);
    res.status(500).json({ mensagem: "Não foi possível adicionar a foto." });
  }
}

async function excluirPortfolio(req, res) {
  try {
    const resultado = await pool.query(
      "DELETE FROM professional_portfolio WHERE id = $1 AND professional_id = $2 RETURNING id",
      [req.params.id, req.session.usuario.id],
    );
    if (!resultado.rowCount)
      return res.status(404).json({ mensagem: "Imagem não encontrada." });
    res.json({ mensagem: "Imagem removida do portfólio." });
  } catch (error) {
    console.error("Erro ao excluir portfólio:", error);
    res.status(500).json({ mensagem: "Não foi possível remover a imagem." });
  }
}

module.exports = {
  statusFotoPerfil,
  salvarFotoPerfil,
  buscarFotoPerfil,
  listarPortfolio,
  adicionarPortfolio,
  excluirPortfolio,
};
