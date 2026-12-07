const express = require("express");
const router = express.Router();

const serviceController = require("../controllers/serviceController");
const {
  verificarAutenticacao,
  verificarPermissao,
} = require("../middleware/authMiddleware");

router.get("/categorias", serviceController.listarCategorias);

router.get("/catalogo", serviceController.listarCatalogo);

router.post(
  "/",
  verificarAutenticacao,
  verificarPermissao("profissional"),
  serviceController.cadastrarServico,
);

router.get(
  "/meus-servicos",
  verificarAutenticacao,
  verificarPermissao("profissional"),
  serviceController.listarMeusServicos,
);

router.put(
  "/:id",
  verificarAutenticacao,
  verificarPermissao("profissional"),
  serviceController.editarServico,
);

router.delete(
  "/:id",
  verificarAutenticacao,
  verificarPermissao("profissional"),
  serviceController.excluirServico,
);

module.exports = router;
