const express = require("express");
const router = express.Router();
const controller = require("../controllers/dashboardController");
const {
  verificarAutenticacao,
  verificarPermissao,
} = require("../middleware/authMiddleware");

router.get(
  "/profissional",
  verificarAutenticacao,
  verificarPermissao("profissional"),
  controller.buscarDesempenhoProfissional,
);

module.exports = router;
