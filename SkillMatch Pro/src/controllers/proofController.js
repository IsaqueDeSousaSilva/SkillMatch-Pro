const pool = require("../config/database");
const { criarNotificacao } = require("../utils/notifications");

function identificarImagem(buffer) {
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  )
    return "image/jpeg";
  if (
    buffer.length >= 8 &&
    buffer
      .subarray(0, 8)
      .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  )
    return "image/png";
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  )
    return "image/webp";
  return null;
}

async function enviarComprovacao(req, res) {
  const appointmentId = Number(req.params.appointmentId);
  const foto = String(req.body.foto || "");
  const mensagem = String(req.body.mensagem || "")
    .trim()
    .slice(0, 500);

  if (!Number.isInteger(appointmentId) || appointmentId <= 0) {
    return res.status(400).json({ mensagem: "Agendamento inválido." });
  }

  const partes = foto.match(
    /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/,
  );
  if (!partes) {
    return res
      .status(400)
      .json({ mensagem: "Envie uma foto JPG, PNG ou WebP válida." });
  }

  const buffer = Buffer.from(partes[2], "base64");
  if (buffer.length === 0 || buffer.length > 4 * 1024 * 1024) {
    return res
      .status(400)
      .json({ mensagem: "A foto deve ter no máximo 4 MB." });
  }

  const mimeReal = identificarImagem(buffer);
  if (!mimeReal || mimeReal !== partes[1]) {
    return res
      .status(400)
      .json({
        mensagem: "O arquivo enviado não corresponde a uma imagem válida.",
      });
  }

  try {
    const agendamento = await pool.query(
      `SELECT a.id, a.client_id, a.professional_id,
                    a.status,
                    NOW() >= a.scheduled_at + (s.duration_minutes * INTERVAL '1 minute') AS horario_encerrado
             FROM appointments a
             INNER JOIN services s ON s.id = a.service_id
             WHERE a.id = $1 AND a.professional_id = $2`,
      [appointmentId, req.session.usuario.id],
    );

    if (agendamento.rowCount === 0) {
      return res.status(404).json({ mensagem: "Agendamento não encontrado." });
    }

    const item = agendamento.rows[0];
    if (!["confirmado", "em_revisao"].includes(item.status)) {
      return res
        .status(400)
        .json({
          mensagem:
            "Este agendamento não está disponível para envio de comprovação.",
        });
    }

    if (!item.horario_encerrado) {
      return res
        .status(400)
        .json({
          mensagem:
            "A comprovação só pode ser enviada após o término previsto do serviço.",
        });
    }

    const conexao = await pool.connect();
    let proof;
    try {
      await conexao.query("BEGIN");
      const insercao = await conexao.query(
        `INSERT INTO service_proofs
                    (appointment_id, professional_id, client_id, photo, mime_type, message, status)
                 VALUES ($1, $2, $3, $4, $5, $6, 'aguardando_cliente')
                 RETURNING id, submitted_at`,
        [
          appointmentId,
          item.professional_id,
          item.client_id,
          buffer,
          mimeReal,
          mensagem || null,
        ],
      );
      await conexao.query(
        `UPDATE appointments SET status = 'aguardando_confirmacao' WHERE id = $1`,
        [appointmentId],
      );
      await conexao.query("COMMIT");
      proof = insercao.rows[0];
    } catch (error) {
      await conexao.query("ROLLBACK");
      throw error;
    } finally {
      conexao.release();
    }

    criarNotificacao(
      item.client_id,
      "Comprovação de serviço recebida",
      "O profissional enviou uma foto do resultado. Confira e confirme a realização ou informe se há algum problema.",
      "comprovacao",
      appointmentId,
    ).catch((error) => console.error("Erro ao notificar comprovação:", error));

    res
      .status(201)
      .json({
        mensagem:
          "Comprovação enviada. O cliente foi avisado para analisar a foto.",
        comprovacao: { id: proof.id },
      });
  } catch (error) {
    console.error("Erro ao enviar comprovação:", error);
    res
      .status(500)
      .json({ mensagem: "Não foi possível enviar a comprovação." });
  }
}

async function listarPendentesCliente(req, res) {
  try {
    const resultado = await pool.query(
      `SELECT DISTINCT ON (sp.appointment_id)
                sp.id AS proof_id,
                sp.appointment_id,
                sp.message AS mensagem_profissional,
                sp.submitted_at,
                a.scheduled_at,
                s.title AS servico,
                u.name AS profissional
             FROM service_proofs sp
             INNER JOIN appointments a ON a.id = sp.appointment_id
             INNER JOIN services s ON s.id = a.service_id
             INNER JOIN users u ON u.id = sp.professional_id
             WHERE sp.client_id = $1
             AND sp.status = 'aguardando_cliente'
             AND a.status = 'aguardando_confirmacao'
             ORDER BY sp.appointment_id, sp.submitted_at DESC`,
      [req.session.usuario.id],
    );

    res.json({ comprovacoes: resultado.rows });
  } catch (error) {
    console.error("Erro ao listar comprovações:", error);
    res
      .status(500)
      .json({ mensagem: "Não foi possível carregar as comprovações." });
  }
}

async function buscarFoto(req, res) {
  try {
    const resultado = await pool.query(
      `SELECT photo, mime_type, client_id, professional_id
             FROM service_proofs WHERE id = $1`,
      [req.params.proofId],
    );

    if (resultado.rowCount === 0) {
      return res.status(404).json({ mensagem: "Foto não encontrada." });
    }

    const prova = resultado.rows[0];
    const userId = req.session.usuario.id;
    if (![prova.client_id, prova.professional_id].includes(userId)) {
      return res
        .status(403)
        .json({
          mensagem: "Você não tem permissão para visualizar esta foto.",
        });
    }

    res.set("Content-Type", prova.mime_type);
    res.set("Cache-Control", "private, no-store");
    res.set("X-Content-Type-Options", "nosniff");
    res.send(prova.photo);
  } catch (error) {
    console.error("Erro ao buscar foto:", error);
    res.status(500).json({ mensagem: "Não foi possível carregar a foto." });
  }
}

async function responderComprovacao(req, res) {
  const proofId = Number(req.params.proofId);
  const resposta = String(req.body.resposta || "");
  const mensagem = String(req.body.mensagem || "")
    .trim()
    .slice(0, 1000);

  if (
    !Number.isInteger(proofId) ||
    !["confirmado", "problema"].includes(resposta)
  ) {
    return res.status(400).json({ mensagem: "Resposta inválida." });
  }

  if (resposta === "problema" && mensagem.length < 5) {
    return res
      .status(400)
      .json({ mensagem: "Descreva o problema em pelo menos 5 caracteres." });
  }

  const conexao = await pool.connect();
  try {
    await conexao.query("BEGIN");
    const prova = await conexao.query(
      `SELECT id, appointment_id, professional_id
             FROM service_proofs
             WHERE id = $1 AND client_id = $2 AND status = 'aguardando_cliente'
             FOR UPDATE`,
      [proofId, req.session.usuario.id],
    );

    if (prova.rowCount === 0) {
      await conexao.query("ROLLBACK");
      return res
        .status(404)
        .json({ mensagem: "Comprovação não encontrada ou já respondida." });
    }

    const item = prova.rows[0];
    const novoStatus = resposta === "confirmado" ? "confirmado" : "problema";
    const statusAgendamento =
      resposta === "confirmado" ? "concluido" : "em_revisao";

    await conexao.query(
      `UPDATE service_proofs
             SET status = $1, client_feedback = $2, responded_at = CURRENT_TIMESTAMP
             WHERE id = $3`,
      [novoStatus, mensagem || null, proofId],
    );
    await conexao.query(`UPDATE appointments SET status = $1 WHERE id = $2`, [
      statusAgendamento,
      item.appointment_id,
    ]);
    await conexao.query("COMMIT");

    const titulo =
      resposta === "confirmado"
        ? "Serviço confirmado pelo cliente"
        : "Cliente informou um problema";
    const texto =
      resposta === "confirmado"
        ? "O cliente confirmou a realização do serviço. O agendamento foi concluído e já pode receber avaliação."
        : `O cliente informou um problema na comprovação: ${mensagem}`;

    criarNotificacao(
      item.professional_id,
      titulo,
      texto,
      "comprovacao",
      item.appointment_id,
    ).catch((error) =>
      console.error("Erro ao notificar resposta da comprovação:", error),
    );

    res.json({
      mensagem:
        resposta === "confirmado"
          ? "Serviço confirmado. Agora você pode avaliar o profissional."
          : "Problema registrado. O profissional foi avisado para verificar e enviar uma nova comprovação após resolver.",
    });
  } catch (error) {
    await conexao.query("ROLLBACK");
    console.error("Erro ao responder comprovação:", error);
    res
      .status(500)
      .json({ mensagem: "Não foi possível registrar sua resposta." });
  } finally {
    conexao.release();
  }
}

module.exports = {
  enviarComprovacao,
  listarPendentesCliente,
  buscarFoto,
  responderComprovacao,
};
