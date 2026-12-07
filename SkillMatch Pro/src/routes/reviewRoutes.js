const express = require("express");
const router = express.Router();

const reviewController = require("../controllers/reviewController");

const {
  verificarAutenticacao,
  verificarPermissao,
} = require("../middleware/authMiddleware");

router.get(
  "/pendentes",
  verificarAutenticacao,
  verificarPermissao("cliente"),
  reviewController.listarPendentes,
);

router.post(
  "/",
  verificarAutenticacao,
  verificarPermissao("cliente"),
  reviewController.cadastrarAvaliacao,
);

router.get(
  "/profissional",
  verificarAutenticacao,
  verificarPermissao("profissional"),
  reviewController.listarAvaliacoesProfissional,
);

module.exports = router;
