const pool = require("../config/database");

async function buscarDesempenhoProfissional(req, res) {
  try {
    const resultado = await pool.query(
      `SELECT
                (SELECT COUNT(*)::INTEGER
                 FROM appointments
                 WHERE professional_id = $1 AND status = 'concluido') AS servicos_concluidos,
                (SELECT COUNT(*)::INTEGER
                 FROM appointments
                 WHERE professional_id = $1 AND status IN ('pendente', 'confirmado', 'aguardando_confirmacao', 'em_revisao')) AS agendamentos_ativos,
                (SELECT COALESCE(SUM(p.amount), 0)::NUMERIC(12,2)
                 FROM payments p
                 INNER JOIN appointments a ON a.id = p.appointment_id
                 WHERE a.professional_id = $1 AND p.status = 'aprovado') AS faturamento,
                (SELECT COUNT(*)::INTEGER
                 FROM reviews
                 WHERE professional_id = $1) AS quantidade_avaliacoes,
                (SELECT COALESCE(AVG(rating), 0)::NUMERIC(3,2)
                 FROM reviews
                 WHERE professional_id = $1) AS media_notas`,
      [req.session.usuario.id],
    );

    res.json({ desempenho: resultado.rows[0] });
  } catch (error) {
    console.error("Erro ao consultar desempenho:", error);
    res
      .status(500)
      .json({ mensagem: "Não foi possível carregar o painel de desempenho." });
  }
}

module.exports = { buscarDesempenhoProfissional };
