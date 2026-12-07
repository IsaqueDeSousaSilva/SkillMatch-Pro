const express = require("express");
const router = express.Router();

const availabilityController = require("../controllers/availabilityController");
const {
  verificarAutenticacao,
  verificarPermissao,
} = require("../middleware/authMiddleware");

router.get(
  "/publico/:professionalId",
  availabilityController.buscarDisponibilidadePublica,
);

router.get(
  "/profissional",
  verificarAutenticacao,
  verificarPermissao("profissional"),
  availabilityController.buscarDisponibilidade,
);

router.put(
  "/profissional",
  verificarAutenticacao,
  verificarPermissao("profissional"),
  availabilityController.salvarDisponibilidade,
);

module.exports = router;
