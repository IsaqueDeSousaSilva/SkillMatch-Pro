const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");
const accountController = require("../controllers/accountController");

router.post("/register", authController.cadastrar);
router.post("/login", authController.login);
router.get("/me", authController.verificarSessao);
router.post("/logout", authController.logout);
router.put(
  "/password",
  authMiddleware.verificarAutenticacao,
  accountController.alterarSenha,
);
router.post(
  "/deactivate",
  authMiddleware.verificarAutenticacao,
  accountController.desativarConta,
);
router.get(
  "/teste-protegido",
  authMiddleware.verificarAutenticacao,
  (req, res) => {
    res.json({
      mensagem: "Você acessou uma rota protegida!",
      usuario: req.session.usuario,
    });
  },
);

module.exports = router;
