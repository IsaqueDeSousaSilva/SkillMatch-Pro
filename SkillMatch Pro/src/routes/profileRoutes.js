const express = require("express");
const router = express.Router();

const profileController = require("../controllers/profileController");
const accountController = require("../controllers/accountController");

const {
  verificarAutenticacao,
  verificarPermissao,
} = require("../middleware/authMiddleware");

router.get("/conta", verificarAutenticacao, accountController.buscarDadosConta);
router.put(
  "/conta",
  verificarAutenticacao,
  accountController.atualizarDadosConta,
);

router.get(
  "/profissional",
  verificarAutenticacao,
  verificarPermissao("profissional"),
  profileController.buscarPerfil,
);

router.put(
  "/profissional",
  verificarAutenticacao,
  verificarPermissao("profissional"),
  profileController.atualizarPerfil,
);

router.get("/publico/:id", profileController.buscarPerfilPublico);

module.exports = router;
