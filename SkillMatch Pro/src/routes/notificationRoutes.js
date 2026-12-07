const express = require("express");
const router = express.Router();
const controller = require("../controllers/notificationController");
const { verificarAutenticacao } = require("../middleware/authMiddleware");

router.use(verificarAutenticacao);
router.get("/", controller.listarNotificacoes);
router.patch("/ler-todas", controller.marcarTodasComoLidas);
router.patch("/:id/lida", controller.marcarComoLida);

module.exports = router;
