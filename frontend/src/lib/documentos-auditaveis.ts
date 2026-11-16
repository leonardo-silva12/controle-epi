import { supabase } from "@/integrations/supabase/client";

export type TipoDocumentoEpi = "COMPROVANTE_ACEITE" | "FICHA_CONSOLIDADA";

export type SnapshotItemDocumento = {
  id?: string;
  codigo_item?: string | null;
  descricao_item?: string;
  ca?: string | null;
  quantidade?: number | string;
  unidade?: string | null;
};

export type SnapshotDocumento = {
  retirada_id?: string;
  sigob_id?: string | null;
  origem?: string;
  solicitacao_id?: string | null;
  solicitacao_numero?: number | null;
  solicitacao_tipo?: string | null;
  codigo_contingencia?: string | null;
  data_retirada?: string;
  obra?: { id?: string; nome?: string };
  colaborador?: {
    id?: string;
    re?: string;
    nome?: string;
    funcao?: string | null;
    cc?: string | null;
  };
  itens?: SnapshotItemDocumento[];
  termo_versao?: string;
  termo_texto?: string;
};

export type AceiteDocumentoLegado = {
  id: string;
  protocolo: string;
  termo_versao: string;
  termo_texto: string;
  snapshot: SnapshotDocumento;
  snapshot_hash: string;
  assinatura_arquivo: string | null;
  assinatura_hash: string | null;
  registrado_em_servidor: string;
  assinado_em_dispositivo: string | null;
  integrity_hmac: string;
  integrity_payload_version: string;
  selado_em: string;
  selado_origem: string;
};

export type EvidenciaDocumento = {
  id: string;
  tipo_evidencia: "ACEITE_ELETRONICO" | "FICHA_FISICA";
  metodo_confirmacao: string;
  protocolo: string;
  termo_versao: string;
  termo_texto: string;
  snapshot: SnapshotDocumento;
  snapshot_hash: string;
  arquivo_bucket: "aceites" | "contingencias" | null;
  arquivo_path: string | null;
  arquivo_nome: string | null;
  arquivo_mime: string | null;
  arquivo_hash: string | null;
  registrado_em_servidor: string;
  confirmado_em: string | null;
  integrity_hmac: string | null;
  integrity_payload_version: string;
  selado_em: string;
  selado_origem: string;
};

export type ConteudoDocumentoEpi = {
  schema_version: "DOC_EPI_V1" | "DOC_EPI_V2";
  documento_id: string;
  protocolo: string;
  tipo: TipoDocumentoEpi;
  colaborador_id: string;
  periodo_inicio: string | null;
  periodo_fim: string | null;
  gerado_em: string;
  gerado_por: string;
  aceites?: AceiteDocumentoLegado[];
  evidencias?: EvidenciaDocumento[];
};

export function evidenciasDocumento(conteudo: ConteudoDocumentoEpi): EvidenciaDocumento[] {
  if (conteudo.evidencias?.length) return conteudo.evidencias;
  return (conteudo.aceites ?? []).map((aceite) => ({
    id: aceite.id,
    tipo_evidencia: "ACEITE_ELETRONICO" as const,
    metodo_confirmacao: aceite.assinatura_arquivo ? "ASSINATURA_ELETRONICA" : "BIOMETRIA_FACIAL",
    protocolo: aceite.protocolo,
    termo_versao: aceite.termo_versao,
    termo_texto: aceite.termo_texto,
    snapshot: aceite.snapshot,
    snapshot_hash: aceite.snapshot_hash,
    arquivo_bucket: aceite.assinatura_arquivo ? "aceites" : null,
    arquivo_path: aceite.assinatura_arquivo,
    arquivo_nome: null,
    arquivo_mime: null,
    arquivo_hash: aceite.assinatura_hash,
    registrado_em_servidor: aceite.registrado_em_servidor,
    confirmado_em: aceite.assinado_em_dispositivo,
    integrity_hmac: aceite.integrity_hmac,
    integrity_payload_version: aceite.integrity_payload_version,
    selado_em: aceite.selado_em,
    selado_origem: aceite.selado_origem,
  }));
}

export async function emitirDocumentoEpi({
  tipo,
  retiradaIds,
  periodoInicio = null,
  periodoFim = null,
}: {
  tipo: TipoDocumentoEpi;
  retiradaIds: string[];
  periodoInicio?: string | null;
  periodoFim?: string | null;
}) {
  const { data, error } = await supabase.rpc("emitir_documento_epi_retiradas", {
    _tipo: tipo,
    _retirada_ids: retiradaIds,
    ...(periodoInicio !== null ? { _periodo_inicio: periodoInicio } : {}),
    ...(periodoFim !== null ? { _periodo_fim: periodoFim } : {}),
  });
  if (error) throw error;
  const emissao = data?.[0];
  if (!emissao) throw new Error("O documento não foi emitido.");
  return emissao;
}

export function rotuloTipoDocumento(tipo: TipoDocumentoEpi) {
  return tipo === "COMPROVANTE_ACEITE" ? "Comprovante de entrega de EPI" : "Ficha de EPI consolidada";
}

export function nomeArquivoDocumento(tipo: TipoDocumentoEpi, conteudo: ConteudoDocumentoEpi) {
  const evidenciaMaisRecente = evidenciasDocumento(conteudo).at(-1);
  const colaborador = evidenciaMaisRecente?.snapshot.colaborador;
  const nome = (colaborador?.nome ?? "COLABORADOR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, "_")
    .toUpperCase();
  const reLimpo = (colaborador?.re ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "")
    .replace(/^RE/i, "")
    .toUpperCase();
  const identificadorRe = reLimpo ? `RE${reLimpo}` : "RE_NAO_INFORMADO";
  const data = conteudo.gerado_em.slice(0, 10).replaceAll("-", "");
  return `${tipo === "COMPROVANTE_ACEITE" ? "COMPROVANTE_EPI" : "FICHA_EPI"}_${nome}_${identificadorRe}_${data}`;
}
