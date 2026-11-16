import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { PDFDocument, StandardFonts, rgb } from "https://esm.sh/pdf-lib@1.17.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const BUCKET = "vales-desconto";
const ORANGE = rgb(1, 75 / 255, 0);
const DARK = rgb(0.18, 0.18, 0.18);
const MUTED = rgb(0.42, 0.42, 0.42);
const LIGHT = rgb(0.94, 0.94, 0.94);

function json(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

function envKey(nameNew: string, nameLegacy: string) {
  const direct = Deno.env.get(nameLegacy);
  if (direct) return direct;
  const raw = Deno.env.get(nameNew);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Record<string, string>;
    return parsed.default ?? Object.values(parsed)[0] ?? null;
  } catch {
    return null;
  }
}

function escapeHtml(value: unknown) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function moeda(valor: unknown) {
  const numero = Number(valor ?? 0);
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Number.isFinite(numero) ? numero : 0);
}

function dataHora(valor: unknown) {
  if (!valor) return "Nao informado";
  const data = new Date(String(valor));
  if (Number.isNaN(data.getTime())) return String(valor);
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Recife",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(data);
}

function numeroVale(snapshot: Record<string, unknown>) {
  return `VD-${String(snapshot.numero ?? "").padStart(6, "0")}`;
}

function bytesToBase64(bytes: Uint8Array) {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, Math.min(i + chunk, bytes.length)));
  }
  return btoa(binary);
}

async function sha256Hex(bytes: Uint8Array) {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes as unknown as ArrayBuffer));
  return Array.from(digest).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function wrapText(text: string, font: any, size: number, maxWidth: number) {
  const words = String(text ?? "").split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

async function gerarPdf(snapshot: Record<string, any>) {
  const pdf = await PDFDocument.create();
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const width = 595.28;
  const height = 841.89;
  const margin = 42;
  let page = pdf.addPage([width, height]);
  let y = height - margin;

  const novaPagina = () => {
    page = pdf.addPage([width, height]);
    y = height - margin;
  };

  const garantir = (necessario: number) => {
    if (y - necessario < margin) novaPagina();
  };

  const texto = (value: string, x: number, size = 10, font = regular, color = DARK) => {
    page.drawText(value, { x, y, size, font, color });
  };

  const linha = (yy: number) => page.drawLine({ start: { x: margin, y: yy }, end: { x: width - margin, y: yy }, thickness: 0.7, color: LIGHT });

  // Cabecalho
  page.drawRectangle({ x: 0, y: height - 92, width, height: 92, color: ORANGE });
  page.drawText("MCM", { x: margin, y: height - 56, size: 26, font: bold, color: rgb(1, 1, 1) });
  page.drawText("CENTRAL DE EPIs MCM", { x: margin + 72, y: height - 50, size: 13, font: bold, color: rgb(1, 1, 1) });
  page.drawText("VALE DESCONTO", { x: margin + 72, y: height - 70, size: 11, font: regular, color: rgb(1, 1, 1) });
  page.drawText(numeroVale(snapshot), { x: width - margin - 92, y: height - 61, size: 12, font: bold, color: rgb(1, 1, 1) });
  y = height - 122;

  const campo = (rotulo: string, valor: string, x: number, largura: number) => {
    page.drawText(rotulo.toUpperCase(), { x, y, size: 7.5, font: bold, color: MUTED });
    const lines = wrapText(valor || "-", regular, 10, largura);
    lines.slice(0, 2).forEach((line, idx) => page.drawText(line, { x, y: y - 14 - idx * 12, size: 10, font: regular, color: DARK }));
  };

  campo("Funcionario", String(snapshot.colaborador ?? "-"), margin, 245);
  campo("R.E.", String(snapshot.re ?? "-"), margin + 265, 80);
  campo("Funcao", String(snapshot.funcao ?? "-"), margin + 365, 145);
  y -= 50;
  campo("Obra", String(snapshot.obra ?? "-"), margin, 245);
  campo("Retirada", dataHora(snapshot.data_retirada), margin + 265, 115);
  campo("Decisao", "NAO ABONADO", margin + 400, 110);
  y -= 48;
  linha(y);
  y -= 24;

  page.drawText("ITENS", { x: margin, y, size: 10, font: bold, color: DARK });
  y -= 18;

  const cols = [margin, margin + 52, margin + 258, margin + 323, margin + 372, margin + 448];
  const headers = ["Qtd.", "Material", "CA", "Unit.", "Total"];
  page.drawRectangle({ x: margin, y: y - 18, width: width - margin * 2, height: 22, color: LIGHT });
  headers.forEach((h, idx) => page.drawText(h, { x: cols[idx], y: y - 11, size: 8, font: bold, color: DARK }));
  y -= 28;

  const itens = Array.isArray(snapshot.itens) ? snapshot.itens : [];
  for (const item of itens) {
    const desc = `${item.descricao_item ?? ""} (Cod. ${item.codigo_item ?? "-"})`;
    const descLines = wrapText(desc, regular, 8.5, 195);
    const rowHeight = Math.max(28, descLines.length * 11 + 8);
    garantir(rowHeight + 20);
    page.drawText(`${Number(item.quantidade ?? 0).toLocaleString("pt-BR", { maximumFractionDigits: 3 })} ${item.unidade ?? "UN"}`, { x: cols[0], y, size: 8.5, font: regular, color: DARK });
    descLines.forEach((line, idx) => page.drawText(line, { x: cols[1], y: y - idx * 11, size: 8.5, font: regular, color: DARK }));
    page.drawText(String(item.ca ?? "Nao informado"), { x: cols[2], y, size: 8.5, font: regular, color: DARK });
    page.drawText(item.valor_unitario == null ? "-" : moeda(item.valor_unitario), { x: cols[3], y, size: 8.5, font: regular, color: DARK });
    page.drawText(item.valor_total == null ? "-" : moeda(item.valor_total), { x: cols[4], y, size: 8.5, font: bold, color: DARK });
    y -= rowHeight;
    linha(y + 7);
    y -= 5;
  }

  garantir(120);
  y -= 6;
  page.drawText("TOTAL", { x: width - margin - 150, y, size: 9, font: bold, color: MUTED });
  page.drawText(moeda(snapshot.valor_total), { x: width - margin - 75, y, size: 11, font: bold, color: DARK });
  y -= 34;

  page.drawText("REGISTROS DIGITAIS", { x: margin, y, size: 10, font: bold, color: DARK });
  y -= 20;
  const registros = [
    ["Almoxarife", String(snapshot.almoxarife ?? "Nao informado")],
    ["Ciencia do colaborador", snapshot.ciencia_colaborador_em ? `Biometria em ${dataHora(snapshot.ciencia_colaborador_em)}` : "Nao registrada"],
    ["Gestao da Obra", String(snapshot.gestor ?? "Nao informado")],
    ["Decisao", `Nao abonar - ${dataHora(snapshot.decisao_em)}`],
  ];
  for (const [r, v] of registros) {
    page.drawText(`${r}:`, { x: margin, y, size: 8.5, font: bold, color: MUTED });
    const lines = wrapText(v, regular, 8.5, width - margin * 2 - 130);
    lines.forEach((line, idx) => page.drawText(line, { x: margin + 125, y: y - idx * 11, size: 8.5, font: regular, color: DARK }));
    y -= Math.max(18, lines.length * 11 + 4);
  }

  if (snapshot.decisao_observacao) {
    garantir(70);
    y -= 5;
    page.drawText("Observacao da Gestao", { x: margin, y, size: 8.5, font: bold, color: MUTED });
    y -= 14;
    const obs = wrapText(String(snapshot.decisao_observacao), regular, 8.5, width - margin * 2);
    obs.forEach((line, idx) => page.drawText(line, { x: margin, y: y - idx * 11, size: 8.5, font: regular, color: DARK }));
    y -= obs.length * 11 + 14;
  }

  garantir(46);
  linha(y);
  y -= 18;
  page.drawText("Documento gerado pela Central de EPIs MCM a partir do registro digital do Vale Desconto.", { x: margin, y, size: 7.5, font: regular, color: MUTED });
  page.drawText(`Gerado em ${dataHora(new Date().toISOString())}`, { x: margin, y: y - 12, size: 7.5, font: regular, color: MUTED });

  return new Uint8Array(await pdf.save());
}

function emailHtml(snapshot: Record<string, any>, destinatarioNome: string | null) {
  const itens = Array.isArray(snapshot.itens) ? snapshot.itens : [];
  const rows = itens.map((item: Record<string, any>) => `
    <tr>
      <td style="padding:8px;border-bottom:1px solid #eaeaea">${escapeHtml(item.quantidade)} ${escapeHtml(item.unidade ?? "UN")}</td>
      <td style="padding:8px;border-bottom:1px solid #eaeaea"><strong>${escapeHtml(item.descricao_item)}</strong><br><span style="color:#666;font-size:12px">Codigo ${escapeHtml(item.codigo_item)}</span></td>
      <td style="padding:8px;border-bottom:1px solid #eaeaea">${escapeHtml(item.ca ?? "Nao informado")}</td>
      <td style="padding:8px;border-bottom:1px solid #eaeaea;text-align:right">${escapeHtml(moeda(item.valor_total))}</td>
    </tr>`).join("");

  return `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#333;margin:0;padding:0;background:#f6f6f6">
    <div style="max-width:720px;margin:24px auto;background:#fff;border:1px solid #eaeaea;border-radius:8px;overflow:hidden">
      <div style="background:#ff4b00;color:#fff;padding:20px 24px">
        <div style="font-size:20px;font-weight:700">Central de EPIs MCM</div>
        <div style="margin-top:4px">Vale Desconto ${escapeHtml(numeroVale(snapshot))}</div>
      </div>
      <div style="padding:24px">
        <p>Olá${destinatarioNome ? `, ${escapeHtml(destinatarioNome)}` : ""}.</p>
        <p>Segue para providências administrativas o Vale Desconto referente a uma reposição de EPI por perda, com decisão da Gestão da Obra de <strong>não abonar</strong>.</p>
        <table style="width:100%;border-collapse:collapse;margin:18px 0;font-size:14px">
          <tr><td style="padding:6px 0;color:#666;width:160px">Colaborador</td><td style="padding:6px 0"><strong>${escapeHtml(snapshot.colaborador)}</strong></td></tr>
          <tr><td style="padding:6px 0;color:#666">R.E.</td><td style="padding:6px 0">${escapeHtml(snapshot.re)}</td></tr>
          <tr><td style="padding:6px 0;color:#666">Função</td><td style="padding:6px 0">${escapeHtml(snapshot.funcao ?? "-")}</td></tr>
          <tr><td style="padding:6px 0;color:#666">Obra</td><td style="padding:6px 0">${escapeHtml(snapshot.obra)}</td></tr>
          <tr><td style="padding:6px 0;color:#666">Retirada</td><td style="padding:6px 0">${escapeHtml(dataHora(snapshot.data_retirada))}</td></tr>
          <tr><td style="padding:6px 0;color:#666">Gestor</td><td style="padding:6px 0">${escapeHtml(snapshot.gestor ?? "-")}</td></tr>
          <tr><td style="padding:6px 0;color:#666">Decisão</td><td style="padding:6px 0"><strong>Não abonar</strong> — ${escapeHtml(dataHora(snapshot.decisao_em))}</td></tr>
        </table>
        <table style="width:100%;border-collapse:collapse;margin:18px 0;font-size:13px">
          <thead><tr style="background:#f1f1f1"><th style="padding:8px;text-align:left">Qtd.</th><th style="padding:8px;text-align:left">EPI</th><th style="padding:8px;text-align:left">CA</th><th style="padding:8px;text-align:right">Valor</th></tr></thead>
          <tbody>${rows}</tbody>
          <tfoot><tr><td colspan="3" style="padding:10px 8px;text-align:right;font-weight:700">Total</td><td style="padding:10px 8px;text-align:right;font-weight:700">${escapeHtml(moeda(snapshot.valor_total))}</td></tr></tfoot>
        </table>
        ${snapshot.decisao_observacao ? `<p><strong>Observação da Gestão:</strong> ${escapeHtml(snapshot.decisao_observacao)}</p>` : ""}
        <p>O PDF do Vale Desconto segue anexado a este e-mail.</p>
        <p style="margin-top:28px;color:#666;font-size:12px">Mensagem automática da Central de EPIs MCM.</p>
      </div>
    </div>
  </body></html>`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });
  if (req.method !== "POST") return json(405, { erro: "Metodo nao permitido." });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const secretKey = envKey("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY");
  const publicKey = envKey("SUPABASE_PUBLISHABLE_KEYS", "SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  if (!supabaseUrl || !secretKey || !publicKey) return json(500, { erro: "Configuracao Supabase incompleta na Edge Function." });

  const authorization = req.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return json(401, { erro: "Usuario nao autenticado." });

  try {
    const authClient = createClient(supabaseUrl, publicKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const token = authorization.slice("Bearer ".length);
    const { data: userData, error: userError } = await authClient.auth.getUser(token);
    if (userError || !userData.user) return json(401, { erro: "Sessao invalida." });
    const usuarioId = userData.user.id;

    const admin = createClient(supabaseUrl, secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const body = await req.json().catch(() => ({}));
    const valeId = String(body?.vale_id ?? "");
    const acao = String(body?.acao ?? "enviar").toLowerCase();
    if (!valeId || !["enviar", "pdf"].includes(acao)) return json(400, { erro: "Vale ou acao invalida." });

    const { data: perfil } = await admin.from("profiles").select("id, perfil, ativo").eq("id", usuarioId).maybeSingle();
    if (!perfil?.ativo || !["QSMS_ADMIN", "GESTOR_OBRA"].includes(perfil.perfil)) {
      return json(403, { erro: "Usuario sem permissao para este Vale Desconto." });
    }

    const { data: vale } = await admin.from("vales_desconto").select("id, numero, obra_id, status, decisao").eq("id", valeId).maybeSingle();
    if (!vale || vale.status !== "NAO_ABONADO" || vale.decisao !== "NAO_ABONAR") {
      return json(409, { erro: "O Vale precisa estar como Nao abonado antes do encaminhamento." });
    }

    if (perfil.perfil === "GESTOR_OBRA") {
      const { data: vinculo } = await admin.from("usuarios_obras").select("id").eq("usuario_id", usuarioId).eq("obra_id", vale.obra_id).maybeSingle();
      if (!vinculo) return json(403, { erro: "Gestor sem acesso a obra deste Vale." });
    }

    let { data: encaminhamento } = await admin.from("vale_desconto_encaminhamentos").select("*").eq("vale_id", vale.id).maybeSingle();
    if (!encaminhamento) {
      const { error: prepararErro } = await admin.rpc("preparar_encaminhamento_vale_backend", { _vale_id: vale.id });
      if (prepararErro) throw prepararErro;
      const retorno = await admin.from("vale_desconto_encaminhamentos").select("*").eq("vale_id", vale.id).maybeSingle();
      encaminhamento = retorno.data;
    }
    if (!encaminhamento) return json(409, { erro: "Encaminhamento administrativo nao foi preparado." });

    const snapshot = (encaminhamento.conteudo_snapshot ?? {}) as Record<string, any>;
    const identificador = `VD-${String(vale.numero).padStart(6, "0")}`;
    const filename = `Vale-Desconto-${identificador}.pdf`;
    const storagePath = `${vale.obra_id}/${identificador}/${filename}`;

    let pdfBytes: Uint8Array;
    let pdfHash = String(encaminhamento.pdf_sha256 ?? "");
    if (encaminhamento.pdf_storage_path) {
      const { data: arquivo, error: downloadError } = await admin.storage.from(BUCKET).download(encaminhamento.pdf_storage_path);
      if (downloadError || !arquivo) throw downloadError ?? new Error("PDF do Vale nao encontrado no armazenamento privado.");
      pdfBytes = new Uint8Array(await arquivo.arrayBuffer());
      if (!pdfHash) pdfHash = await sha256Hex(pdfBytes);
    } else {
      pdfBytes = await gerarPdf(snapshot);
      pdfHash = await sha256Hex(pdfBytes);
      const { error: uploadError } = await admin.storage.from(BUCKET).upload(storagePath, pdfBytes, {
        contentType: "application/pdf",
        cacheControl: "3600",
        upsert: false,
      });
      if (uploadError) throw uploadError;
      const { error: updatePdfError } = await admin.from("vale_desconto_encaminhamentos").update({
        pdf_storage_path: storagePath,
        pdf_sha256: pdfHash,
        pdf_gerado_em: new Date().toISOString(),
        atualizado_em: new Date().toISOString(),
      }).eq("id", encaminhamento.id);
      if (updatePdfError) throw updatePdfError;
      encaminhamento.pdf_storage_path = storagePath;
    }

    if (acao === "pdf") {
      const { data: signed, error: signedError } = await admin.storage.from(BUCKET).createSignedUrl(encaminhamento.pdf_storage_path ?? storagePath, 300);
      if (signedError || !signed?.signedUrl) throw signedError ?? new Error("Nao foi possivel gerar o link temporario do PDF.");
      return json(200, { vale: identificador, url: signed.signedUrl, expira_em_segundos: 300 });
    }

    if (encaminhamento.status === "ENVIADO") {
      return json(200, { vale: identificador, status: "ENVIADO", ja_enviado: true, enviado_em: encaminhamento.enviado_em });
    }
    if (!encaminhamento.destinatario_email) {
      return json(409, { erro: "O Apdata ainda nao informou o e-mail do administrativo desta obra." });
    }

    const resendKey = Deno.env.get("RESEND_API_KEY");
    const from = Deno.env.get("VALE_EMAIL_FROM");
    const replyTo = Deno.env.get("VALE_EMAIL_REPLY_TO");
    if (!resendKey || !from) {
      const erroConfig = "Servico de e-mail nao configurado. Defina RESEND_API_KEY e VALE_EMAIL_FROM nos segredos da Edge Function.";
      await admin.rpc("marcar_encaminhamento_vale_erro", { _encaminhamento_id: encaminhamento.id, _erro: erroConfig, _provider: "RESEND" });
      return json(503, { erro: erroConfig });
    }

    const payload: Record<string, unknown> = {
      from,
      to: [encaminhamento.destinatario_email],
      subject: encaminhamento.assunto,
      html: emailHtml(snapshot, encaminhamento.destinatario_nome),
      attachments: [{ filename, content: bytesToBase64(pdfBytes), content_type: "application/pdf" }],
      tags: [{ name: "tipo", value: "vale-desconto" }, { name: "vale", value: identificador.toLowerCase() }],
    };
    if (replyTo) payload.reply_to = replyTo;

    const resposta = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `vale-desconto/${encaminhamento.id}/${pdfHash.slice(0, 20)}/${String(encaminhamento.destinatario_email).toLowerCase()}`,
      },
      body: JSON.stringify(payload),
    });
    const respostaJson = await resposta.json().catch(() => ({}));
    if (!resposta.ok) {
      const mensagem = String(respostaJson?.message ?? respostaJson?.error ?? `Resend HTTP ${resposta.status}`);
      await admin.rpc("marcar_encaminhamento_vale_erro", { _encaminhamento_id: encaminhamento.id, _erro: mensagem, _provider: "RESEND" });
      await admin.from("vale_desconto_eventos").insert({ vale_id: vale.id, tipo_evento: "ENVIO_EMAIL_SOLICITADO_FALHOU", usuario_id: usuarioId, dados: { erro: mensagem } });
      return json(502, { erro: `Falha no envio: ${mensagem}` });
    }

    const messageId = String(respostaJson?.id ?? "");
    await admin.rpc("marcar_encaminhamento_vale_enviado", {
      _encaminhamento_id: encaminhamento.id,
      _provider: "RESEND",
      _provider_message_id: messageId || null,
    });
    await admin.from("vale_desconto_eventos").insert({
      vale_id: vale.id,
      tipo_evento: "ENVIO_EMAIL_SOLICITADO_PELO_USUARIO",
      usuario_id: usuarioId,
      dados: { destinatario_email: encaminhamento.destinatario_email, provider: "RESEND", provider_message_id: messageId || null },
    });

    return json(200, { vale: identificador, status: "ENVIADO", destinatario: encaminhamento.destinatario_email, provider_message_id: messageId || null });
  } catch (error) {
    console.error(error);
    return json(500, { erro: error instanceof Error ? error.message : "Falha ao processar o Vale Desconto." });
  }
});
