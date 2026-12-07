const express = require("express");
const router = express.Router();
const controller = require("../controllers/supportController");
const {
  verificarAutenticacao,
  verificarPermissao,
} = require("../middleware/authMiddleware");

router.use(verificarAutenticacao);
router.post("/denuncias", controller.registrarDenuncia);
router.get("/denuncias", controller.listarDenuncias);
router.get(
  "/admin/denuncias",
  verificarPermissao("admin"),
  controller.listarDenunciasAdmin,
);
router.patch(
  "/admin/denuncias/:id",
  verificarPermissao("admin"),
  controller.atualizarStatusDenuncia,
);

module.exports = router;
