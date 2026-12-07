const express = require("express");
const router = express.Router();
const controller = require("../controllers/mediaController");
const {
  verificarAutenticacao,
  verificarPermissao,
} = require("../middleware/authMiddleware");
router.get(
  "/foto-perfil/status",
  verificarAutenticacao,
  controller.statusFotoPerfil,
);
router.post("/foto-perfil", verificarAutenticacao, controller.salvarFotoPerfil);
router.get("/foto-perfil/:id", controller.buscarFotoPerfil);
router.get("/portfolio/:id", controller.listarPortfolio);
router.get(
  "/portfolio",
  verificarAutenticacao,
  verificarPermissao("profissional"),
  controller.listarPortfolio,
);
router.post(
  "/portfolio",
  verificarAutenticacao,
  verificarPermissao("profissional"),
  controller.adicionarPortfolio,
);
router.delete(
  "/portfolio/:id",
  verificarAutenticacao,
  verificarPermissao("profissional"),
  controller.excluirPortfolio,
);
module.exports = router;
