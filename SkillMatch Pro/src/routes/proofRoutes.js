const express = require("express");
const router = express.Router();
const controller = require("../controllers/proofController");
const {
  verificarAutenticacao,
  verificarPermissao,
} = require("../middleware/authMiddleware");

router.post(
  "/:appointmentId",
  verificarAutenticacao,
  verificarPermissao("profissional"),
  controller.enviarComprovacao,
);
router.get(
  "/pendentes/cliente",
  verificarAutenticacao,
  verificarPermissao("cliente"),
  controller.listarPendentesCliente,
);
router.get("/:proofId/foto", verificarAutenticacao, controller.buscarFoto);
router.patch(
  "/:proofId/resposta",
  verificarAutenticacao,
  verificarPermissao("cliente"),
  controller.responderComprovacao,
);

module.exports = router;
