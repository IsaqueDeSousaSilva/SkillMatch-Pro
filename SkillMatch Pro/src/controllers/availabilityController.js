const pool = require("../config/database");

async function buscarDisponibilidade(req, res) {
  try {
    const resultado = await pool.query(
      `SELECT id, weekday, start_time, end_time, active
             FROM professional_availability
             WHERE professional_id = $1
             ORDER BY weekday, start_time`,
      [req.session.usuario.id],
    );

    res.json({ horarios: resultado.rows });
  } catch (error) {
    console.error("Erro ao buscar disponibilidade:", error);
    res.status(500).json({
      mensagem: "Erro ao consultar os horários.",
    });
  }
}

async function salvarDisponibilidade(req, res) {
  const horarios = req.body.horarios;
  const profissionalId = req.session.usuario.id;

  if (!Array.isArray(horarios)) {
    return res.status(400).json({
      mensagem: "Informe uma lista de horários válida.",
    });
  }

  for (const horario of horarios) {
    const diaValido =
      Number.isInteger(horario.weekday) &&
      horario.weekday >= 0 &&
      horario.weekday <= 6;

    const horarioValido =
      /^\d{2}:\d{2}$/.test(horario.start_time) &&
      /^\d{2}:\d{2}$/.test(horario.end_time);

    if (
      !diaValido ||
      !horarioValido ||
      horario.start_time >= horario.end_time
    ) {
      return res.status(400).json({
        mensagem: "Verifique os dias e horários informados.",
      });
    }
  }

  for (let i = 0; i < horarios.length; i++) {
    for (let j = i + 1; j < horarios.length; j++) {
      const a = horarios[i];
      const b = horarios[j];

      if (
        a.weekday === b.weekday &&
        a.start_time < b.end_time &&
        b.start_time < a.end_time
      ) {
        return res.status(400).json({
          mensagem: "Existem horários sobrepostos no mesmo dia.",
        });
      }
    }
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    await client.query(
      `DELETE FROM professional_availability
             WHERE professional_id = $1`,
      [profissionalId],
    );

    for (const horario of horarios) {
      await client.query(
        `INSERT INTO professional_availability
                (professional_id, weekday, start_time, end_time, active)
                VALUES ($1, $2, $3, $4, $5)`,
        [
          profissionalId,
          horario.weekday,
          horario.start_time,
          horario.end_time,
          horario.active !== false,
        ],
      );
    }

    await client.query("COMMIT");

    res.json({
      mensagem: "Disponibilidade atualizada com sucesso.",
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Erro ao salvar disponibilidade:", error);

    res.status(500).json({
      mensagem: "Erro ao salvar os horários.",
    });
  } finally {
    client.release();
  }
}

async function buscarDisponibilidadePublica(req, res) {
  const profissionalId = Number(req.params.professionalId);
  const data = req.query.data;

  if (
    !Number.isInteger(profissionalId) ||
    profissionalId <= 0 ||
    !/^\d{4}-\d{2}-\d{2}$/.test(data || "")
  ) {
    return res.status(400).json({
      mensagem: "Informe um profissional e uma data válidos.",
    });
  }

  try {
    const dia = await pool.query(
      `SELECT
                TO_CHAR(start_time, 'HH24:MI') AS start_time,
                TO_CHAR(end_time, 'HH24:MI') AS end_time
             FROM professional_availability
             WHERE professional_id = $1
             AND weekday = EXTRACT(DOW FROM $2::date)::INTEGER
             AND active = TRUE
             ORDER BY start_time`,
      [profissionalId, data],
    );

    const ocupados = await pool.query(
      `SELECT
                TO_CHAR(a.scheduled_at, 'HH24:MI') AS start_time,
                s.duration_minutes
             FROM appointments a
             INNER JOIN services s ON s.id = a.service_id
             WHERE a.professional_id = $1
             AND a.scheduled_at::date = $2::date
             AND a.status IN ('pendente', 'confirmado', 'aguardando_confirmacao', 'em_revisao')
             ORDER BY a.scheduled_at`,
      [profissionalId, data],
    );

    res.json({
      horarios: dia.rows,
      ocupados: ocupados.rows,
    });
  } catch (error) {
    console.error("Erro ao consultar horários públicos:", error);
    res.status(500).json({
      mensagem: "Erro ao consultar os horários disponíveis.",
    });
  }
}

module.exports = {
  buscarDisponibilidade,
  salvarDisponibilidade,
  buscarDisponibilidadePublica,
};
