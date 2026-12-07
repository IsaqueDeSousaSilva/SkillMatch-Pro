require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const path = require("path");
const pool = require("./config/database");
const authRoutes = require("./routes/authRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const session = require("express-session");
const pgSession = require("connect-pg-simple")(session);
const reviewRoutes = require("./routes/reviewRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const profileRoutes = require("./routes/profileRoutes");
const availabilityRoutes = require("./routes/availabilityRoutes");
const favoriteRoutes = require("./routes/favoriteRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const supportRoutes = require("./routes/supportRoutes");
const proofRoutes = require("./routes/proofRoutes");
const chatRoutes = require("./routes/chatRoutes");
const mediaRoutes = require("./routes/mediaRoutes");

const app = express();

if (process.env.NODE_ENV === "production" && !process.env.SESSION_SECRET) {
  throw new Error("Defina SESSION_SECRET no ambiente de produção.");
}

if (!process.env.SESSION_SECRET) {
  console.warn(
    "Aviso: SESSION_SECRET padrão de desenvolvimento em uso. Configure essa variável no arquivo .env.",
  );
}

if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "8mb" }));
app.use(express.urlencoded({ extended: true }));

app.use("/api", (req, res, next) => {
  const metodosAlteracao = ["POST", "PUT", "PATCH", "DELETE"];
  const origem = req.get("origin");

  if (metodosAlteracao.includes(req.method) && origem) {
    try {
      const origemUrl = new URL(origem);
      if (origemUrl.host !== req.get("host")) {
        return res
          .status(403)
          .json({ mensagem: "Origem da requisição não autorizada." });
      }
    } catch (error) {
      return res
        .status(403)
        .json({ mensagem: "Origem da requisição inválida." });
    }
  }

  next();
});

app.use(
  session({
    store: new pgSession({
      pool: pool,
      createTableIfMissing: true,
    }),
    secret:
      process.env.SESSION_SECRET ||
      "skillmatch-pro-chave-local-apenas-desenvolvimento",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    },
  }),
);

app.use("/api/auth", authRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/availability", availabilityRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/support", supportRoutes);
app.use("/api/proofs", proofRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/media", mediaRoutes);

app.use(express.static(path.join(__dirname, "../public")));

app.get("/api/status", async (req, res) => {
  try {
    const resultado = await pool.query("SELECT NOW()");

    res.json({
      mensagem: "SkillMatch Pro funcionando!",
      banco: "PostgreSQL conectado",
      horario: resultado.rows[0].now,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensagem: "Erro ao conectar com o banco de dados.",
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor iniciado em http://localhost:${PORT}`);
});
