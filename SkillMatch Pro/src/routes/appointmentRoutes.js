const express = require("express");
const router = express.Router();

const appointmentController = require("../controllers/appointmentController");

const {
  verificarAutenticacao,
  verificarPermissao,
} = require("../middleware/authMiddleware");

router.post(
  "/",
  verificarAutenticacao,
  verificarPermissao("cliente"),
  appointmentController.solicitarAgendamento,
);

router.get(
  "/profissional",
  verificarAutenticacao,
  verificarPermissao("profissional"),
  appointmentController.listarAgendamentosProfissional,
);

router.patch(
  "/:id/status",
  verificarAutenticacao,
  verificarPermissao("profissional"),
  appointmentController.atualizarStatusAgendamento,
);

router.get(
  "/cliente",
  verificarAutenticacao,
  verificarPermissao("cliente"),
  appointmentController.listarAgendamentosCliente,
);

module.exports = router;
