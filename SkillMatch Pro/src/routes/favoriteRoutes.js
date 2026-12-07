const express = require("express");
const router = express.Router();
const controller = require("../controllers/favoriteController");
const {
  verificarAutenticacao,
  verificarPermissao,
} = require("../middleware/authMiddleware");

router.use(verificarAutenticacao, verificarPermissao("cliente"));
router.get("/", controller.listarFavoritos);
router.post("/:professionalId", controller.adicionarFavorito);
router.delete("/:professionalId", controller.removerFavorito);

module.exports = router;
