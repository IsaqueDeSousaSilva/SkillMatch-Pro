const express = require("express");
const router = express.Router();

const paymentController = require("../controllers/paymentController");

const {
  verificarAutenticacao,
  verificarPermissao,
} = require("../middleware/authMiddleware");

router.get(
  "/pendentes",
  verificarAutenticacao,
  verificarPermissao("cliente"),
  paymentController.listarPendentes,
);

router.post(
  "/",
  verificarAutenticacao,
  verificarPermissao("cliente"),
  paymentController.realizarPagamento,
);

router.get(
  "/cliente",
  verificarAutenticacao,
  verificarPermissao("cliente"),
  paymentController.listarPagamentosCliente,
);

router.get(
  "/profissional",
  verificarAutenticacao,
  verificarPermissao("profissional"),
  paymentController.listarPagamentosProfissional,
);

module.exports = router;
