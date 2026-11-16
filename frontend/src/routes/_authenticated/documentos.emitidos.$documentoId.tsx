import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, CheckCircle2, ExternalLink, FileCheck2, Printer, ShieldCheck } from "lucide-react";

import logoMcm from "@/assets/logo-mcm.png.asset.json";
import { QrCode } from "@/components/qr-code";
import { Button } from "@/components/ui/button";
import { useSessao } from "@/hooks/use-sessao";
import { supabase } from "@/integrations/supabase/client";
import {
  evidenciasDocumento,
  type ConteudoDocumentoEpi,
  type EvidenciaDocumento,
  nomeArquivoDocumento,
  rotuloTipoDocumento,
  type TipoDocumentoEpi,
} from "@/lib/documentos-auditaveis";
import { formatarQuantidade } from "@/lib/aceite-epi";
import { rotuloOrigemRetirada } from "@/lib/origem-retirada";

export const Route = createFileRoute("/_authenticated/documentos/emitidos/$documentoId")({
  head: () => ({ meta: [{ title: "Documento emitido · Central de EPIs MCM" },
      { name: "description", content: "Comprovante emitido com evidências auditáveis de EPI." },
      { property: "og:title", content: "Documento emitido · Central de EPIs MCM" },
      { property: "og:description", content: "Comprovante emitido com evidências auditáveis de EPI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" }] }),
  component: DocumentoEmitido,
});

function chaveArquivo(evidencia: EvidenciaDocumento) {
  return evidencia.arquivo_bucket && evidencia.arquivo_path
    ? `${evidencia.arquivo_bucket}:${evidencia.arquivo_path}`
    : null;
}

function DocumentoEmitido() {
  const { documentoId } = Route.useParams();
  const { data: sessao, isLoading: carregandoSessao } = useSessao();
  const [urlVerificacao, setUrlVerificacao] = useState("");

  const { data: documento, isLoading, error: erroDocumento } = useQuery({
    queryKey: ["documento-emitido", documentoId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("documentos_epi_emitidos")
        .select("id, protocolo, tipo, colaborador_id, periodo_inicio, periodo_fim, conteudo, hash_documento, integrity_hmac, integrity_key_version, gerado_em, gerado_por, status, profiles!documentos_epi_emitidos_gerado_por_fkey(nome)")
        .eq("id", documentoId)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: sessao?.perfil === "QSMS_ADMIN",
  });

  const conteudo = documento?.conteudo as ConteudoDocumentoEpi | undefined;
  const evidencias = useMemo(() => conteudo ? evidenciasDocumento(conteudo) : [], [conteudo]);

  const { data: verificacao, isPending: verificandoIntegridade, isError: falhaVerificacao } = useQuery({
    queryKey: ["verificacao-documento", documento?.protocolo],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("verificar_documento_epi_publico", { _protocolo: documento!.protocolo });
      if (error) throw error;
      return data?.[0] ?? null;
    },
    enabled: Boolean(documento?.protocolo),
  });

  const arquivos = useMemo(
    () => evidencias.filter((e) => e.arquivo_bucket && e.arquivo_path),
    [evidencias],
  );

  const { data: urlsArquivos } = useQuery({
    queryKey: ["arquivos-documento", documentoId, arquivos.map((e) => chaveArquivo(e)).join("|")],
    queryFn: async () => {
      const pares = await Promise.all(
        arquivos.map(async (evidencia) => {
          const key = chaveArquivo(evidencia)!;
          const { data, error } = await supabase.storage
            .from(evidencia.arquivo_bucket!)
            .createSignedUrl(evidencia.arquivo_path!, 900);
          if (error) throw error;
          return [key, data.signedUrl] as const;
        }),
      );
      return Object.fromEntries(pares) as Record<string, string>;
    },
    enabled: arquivos.length > 0,
  });

  useEffect(() => {
    if (!documento?.protocolo || typeof window === "undefined") return;
    setUrlVerificacao(`${window.location.origin}/verificar-documento/${encodeURIComponent(documento.protocolo)}`);
  }, [documento?.protocolo]);

  if (carregandoSessao) return null;
  if (!sessao || sessao.perfil !== "QSMS_ADMIN") return <Navigate to="/retiradas" replace />;
  if (isLoading) return <EstadoDocumento titulo="Carregando documento..." texto="A impressão fica disponível após o carregamento completo." />;
  if (erroDocumento) {
    const inexistente = (erroDocumento as { code?: string }).code === "PGRST116";
    return <EstadoDocumento
      erro={!inexistente}
      titulo={inexistente ? "Documento não encontrado" : "Não foi possível carregar o documento"}
      texto={inexistente ? "A emissão solicitada não existe ou não está disponível para o seu acesso." : "A consulta falhou. Nenhum conteúdo foi exibido; tente novamente."}
    />;
  }
  if (!documento || !conteudo) return <EstadoDocumento titulo="Documento não encontrado" texto="A emissão solicitada não existe ou não está disponível para o seu acesso." />;

  const tipo = documento.tipo as TipoDocumentoEpi;
  const evidenciaMaisRecente = evidencias.at(-1);
  const colaborador = evidenciaMaisRecente?.snapshot.colaborador;
  const integro = verificacao?.integro === true;
  const prontoParaImprimir = Boolean(urlVerificacao) && !verificandoIntegridade;
  const rotuloIntegridade = verificandoIntegridade ? "Em verificação" : falhaVerificacao ? "Não verificada (falha na consulta)" : integro ? "Verificada" : "Pendente/divergente";

  function imprimir() {
    const tituloAnterior = document.title;
    const nomeArquivo = nomeArquivoDocumento(tipo, conteudo!);

    const restaurarTitulo = () => {
      document.title = tituloAnterior;
    };

    document.title = nomeArquivo;
    window.addEventListener("afterprint", restaurarTitulo, { once: true });
    window.print();
  }

  return (
    <div className="space-y-5">
      <div role="toolbar" aria-label="Ações do documento" className="no-print flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Button asChild variant="ghost" size="sm" className="self-start sm:-ml-3">
          <Link to="/documentos"><ArrowLeft aria-hidden="true" className="mr-1 size-4" />Voltar para documentos</Link>
        </Button>
        <div className="flex flex-col gap-1 sm:items-end">
          <Button onClick={imprimir} disabled={!prontoParaImprimir} className="w-full sm:w-auto">
            <Printer aria-hidden="true" className="mr-2 size-4" />Imprimir / Salvar em PDF
          </Button>
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {!urlVerificacao ? "Aguardando o QR de verificação para liberar a impressão." : verificandoIntegridade ? "Consulta de integridade em andamento; impressão ainda indisponível." : falhaVerificacao ? "Falha na consulta de integridade. A impressão está disponível, mas a integridade não foi verificada." : !integro ? "Resultado de integridade pendente/divergente. A impressão está disponível; não representa integridade confirmada." : "Integridade verificada. Impressão disponível."}
          </p>
        </div>
      </div>

      <article className="print-document mx-auto w-full max-w-[210mm] overflow-hidden rounded-xl border border-doc-line bg-doc-paper text-doc-ink shadow-panel">
        <header className="border-b-4 border-doc-brand px-4 py-5 sm:px-7 sm:py-6">
          <div className="flex flex-col-reverse items-start justify-between gap-4 sm:flex-row sm:gap-6">
            <div>
              <img src={logoMcm.url} alt="MCM Engenharia e Montagens" className="h-10 w-auto object-contain" />
              <h1 className="mt-5 text-2xl font-bold tracking-tight text-doc-ink">{rotuloTipoDocumento(tipo)}</h1>
              <p className="mt-1 text-sm text-doc-muted">Documento derivado de evidências auditáveis de entrega de EPI</p>
            </div>
            {urlVerificacao && (
              <div className="print-avoid-break shrink-0 text-center">
                <QrCode valor={urlVerificacao} tamanho={112} titulo="QR de verificação do documento" />
                <p className="mt-1 text-[9px] font-medium uppercase tracking-wide text-doc-muted">Verificar emissão</p>
              </div>
            )}
          </div>

          <div className="mt-5 grid gap-x-6 gap-y-3 border-t border-doc-line pt-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <Campo rotulo="Colaborador" valor={colaborador?.nome ?? "—"} />
            <Campo rotulo="R.E." valor={colaborador?.re ?? "—"} />
            <Campo rotulo="Função" valor={colaborador?.funcao ?? "—"} />
            <Campo rotulo="CC" valor={colaborador?.cc ?? "—"} />
          </div>
        </header>

        <div className="space-y-6 px-4 py-5 sm:px-7 sm:py-6">
          <section className="print-avoid-break grid gap-3 rounded-lg border border-doc-line bg-doc-surface p-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <Campo rotulo="Protocolo do documento" valor={documento.protocolo} mono />
            <Campo rotulo="Emitido em" valor={new Date(documento.gerado_em).toLocaleString("pt-BR")} />
            <Campo rotulo="Emitido por" valor={documento.profiles?.nome ?? "SMS"} />
            <Campo rotulo="Integridade" valor={rotuloIntegridade} />
            {tipo === "FICHA_CONSOLIDADA" && (
              <Campo
                rotulo="Período"
                valor={`${documento.periodo_inicio ? new Date(`${documento.periodo_inicio}T12:00:00`).toLocaleDateString("pt-BR") : "—"} a ${documento.periodo_fim ? new Date(`${documento.periodo_fim}T12:00:00`).toLocaleDateString("pt-BR") : "—"}`}
              />
            )}
          </section>

          {tipo === "COMPROVANTE_ACEITE" ? (
            <Comprovante evidencia={evidencias[0]} arquivoUrl={evidencias[0] ? urlsArquivos?.[chaveArquivo(evidencias[0]) ?? ""] ?? "" : ""} />
          ) : (
            <FichaConsolidada evidencias={evidencias} urlsArquivos={urlsArquivos ?? {}} />
          )}

          <section className="print-avoid-break rounded-lg border border-doc-line p-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-doc-brand" />
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-doc-ink">Rastreabilidade e integridade</h2>
                <p className="mt-1 text-xs leading-5 text-doc-ink-2">
                  Este documento foi gerado a partir de registros imutáveis da Central de EPIs MCM. No fluxo digital, a evidência é o aceite eletrônico com biometria; na contingência, é a ficha física assinada e anexada ao registro.
                </p>
                <p className="mt-3 break-all font-mono text-[9px] leading-4 text-doc-muted">Hash da emissão: {documento.hash_documento}</p>
                <p className="mt-1 break-all font-mono text-[9px] leading-4 text-doc-muted">Selo HMAC: {documento.integrity_hmac}</p>
              </div>
            </div>
          </section>
        </div>

        <footer className="print-avoid-break border-t border-doc-line bg-doc-surface px-4 py-4 sm:px-7 text-[9px] leading-4 text-doc-muted">
          <p>Documento gerado eletronicamente pela Central de EPIs MCM. Não contém CPF. A consulta pública do QR retorna somente informações técnicas da emissão, sem dados pessoais.</p>
          <p className="mt-1 font-mono">{documento.protocolo}</p>
        </footer>
      </article>
    </div>
  );
}

function Comprovante({ evidencia, arquivoUrl }: { evidencia: EvidenciaDocumento | undefined; arquivoUrl?: string }) {
  if (!evidencia) return null;
  const snapshot = evidencia.snapshot;
  return (
    <div className="space-y-6">
      <section>
        <Titulo titulo="Entrega de EPI" />
        <div className="mb-3 grid gap-3 text-sm sm:grid-cols-3">
          <Campo rotulo="Data da retirada" valor={snapshot.data_retirada ? new Date(snapshot.data_retirada).toLocaleString("pt-BR") : "—"} />
          <Campo rotulo="Obra" valor={snapshot.obra?.nome ?? "—"} />
          <Campo rotulo="Origem" valor={rotuloOrigemRetirada(snapshot.origem ?? "", snapshot.sigob_id)} />
        </div>
        <TabelaItens itens={snapshot.itens ?? []} />
      </section>

      <section className="print-avoid-break">
        <Titulo titulo="Declaração e confirmação" />
        <p className="break-words rounded-lg border border-doc-line bg-doc-surface p-4 text-sm leading-6">{evidencia.termo_texto}</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_300px]">
          <div className="text-sm">
            <Campo rotulo={evidencia.tipo_evidencia === "FICHA_FISICA" ? "Código da contingência" : "Protocolo do aceite"} valor={evidencia.protocolo} mono />
            <div className="mt-3"><Campo rotulo="Registrado no servidor" valor={new Date(evidencia.registrado_em_servidor).toLocaleString("pt-BR")} /></div>
            <div className="mt-3"><Campo rotulo="Método de confirmação" valor={evidencia.tipo_evidencia === "FICHA_FISICA" ? "Assinatura manual em ficha física" : "Biometria facial + confirmação eletrônica"} /></div>
            {evidencia.arquivo_hash && <div className="mt-3"><Campo rotulo="Hash da evidência" valor={evidencia.arquivo_hash} mono /></div>}
          </div>
          <Confirmacao evidencia={evidencia} arquivoUrl={arquivoUrl} />
        </div>
      </section>
    </div>
  );
}

function FichaConsolidada({ evidencias, urlsArquivos }: { evidencias: EvidenciaDocumento[]; urlsArquivos: Record<string, string> }) {
  const linhas = evidencias.flatMap((evidencia) =>
    (evidencia.snapshot.itens ?? []).map((item) => ({
      evidencia,
      item,
      data: evidencia.snapshot.data_retirada,
      obra: evidencia.snapshot.obra?.nome ?? "—",
    })),
  );

  return (
    <div className="space-y-6">
      <section>
        <Titulo titulo="Histórico consolidado de entregas" />
        <div className="doc-table-wrap overflow-x-auto rounded-lg border border-doc-line">
          <table className="w-full min-w-[560px] border-collapse text-[10px]">
            <thead className="bg-doc-head text-left uppercase tracking-wide text-doc-ink-2">
              <tr><th className="px-2 py-2">Data</th><th className="px-2 py-2">Código</th><th className="px-2 py-2">EPI</th><th className="px-2 py-2">CA</th><th className="px-2 py-2">Qtd.</th><th className="px-2 py-2">Obra</th><th className="px-2 py-2">Evidência</th></tr>
            </thead>
            <tbody>
              {linhas.map(({ evidencia, item, data, obra }, indice) => (
                <tr key={`${evidencia.id}-${item.id ?? indice}`} className="border-t border-doc-line align-top">
                  <td className="whitespace-nowrap px-2 py-2">{data ? new Date(data).toLocaleDateString("pt-BR") : "—"}</td>
                  <td className="px-2 py-2">{item.codigo_item ?? "—"}</td>
                  <td className="break-words px-2 py-2 font-medium">{item.descricao_item ?? "—"}</td>
                  <td className="whitespace-nowrap px-2 py-2">{item.ca ?? "Não registrado"}</td>
                  <td className="whitespace-nowrap px-2 py-2">{formatarQuantidade(item.quantidade ?? 0, item.unidade)}</td>
                  <td className="break-words px-2 py-2">{obra}</td>
                  <td className="px-2 py-2"><p className="break-all font-mono text-[8px]">{evidencia.protocolo}</p><p className="mt-1 text-[8px] text-doc-muted">{evidencia.tipo_evidencia === "FICHA_FISICA" ? "Ficha física" : "Biometria"}</p></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <Titulo titulo="Confirmações por entrega" />
        <div className="grid gap-3 sm:grid-cols-2">
          {evidencias.map((evidencia) => (
            <div key={evidencia.id} className="print-avoid-break rounded-lg border border-doc-line p-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold">{evidencia.snapshot.data_retirada ? new Date(evidencia.snapshot.data_retirada).toLocaleString("pt-BR") : "Entrega"}</p>
                  <p className="mt-1 font-mono text-[8px] text-doc-muted">{evidencia.protocolo}</p>
                </div>
                <span className={`rounded-full px-2 py-1 text-[8px] font-bold uppercase ${evidencia.tipo_evidencia === "FICHA_FISICA" ? "bg-doc-physical-bg text-doc-physical" : "bg-doc-digital-bg text-doc-digital"}`}>
                  {evidencia.tipo_evidencia === "FICHA_FISICA" ? "Ficha física" : "Biometria"}
                </span>
              </div>
              <div className="mt-3 flex min-h-24 items-center justify-center rounded border border-doc-line bg-doc-paper p-3">
                {evidencia.tipo_evidencia === "FICHA_FISICA" ? (
                  <div className="text-center">
                    <FileCheck2 className="mx-auto size-6 text-doc-physical" />
                    <p className="mt-2 text-[9px] font-medium">Assinatura manual em ficha física anexada</p>
                    <p className="mt-1 text-[8px] text-doc-muted">{evidencia.arquivo_nome ?? "Documento anexado"}</p>
                    {urlsArquivos[chaveArquivo(evidencia) ?? ""] && (
                      <a className="no-print mt-2 inline-flex items-center gap-1 text-[9px] font-medium text-doc-brand underline" href={urlsArquivos[chaveArquivo(evidencia) ?? ""]} target="_blank" rel="noreferrer">
                        Abrir anexo <ExternalLink className="size-3" />
                      </a>
                    )}
                  </div>
                ) : (
                  <span className="text-center text-[9px] font-medium text-doc-digital">Biometria facial + confirmação eletrônica</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function TabelaItens({ itens }: { itens: NonNullable<EvidenciaDocumento["snapshot"]["itens"]> }) {
  return (
    <div className="doc-table-wrap overflow-x-auto rounded-lg border border-doc-line">
      <table className="w-full min-w-[420px] text-sm">
        <thead className="bg-doc-head text-left text-xs uppercase tracking-wide text-doc-ink-2">
          <tr><th className="px-3 py-2">Código</th><th className="px-3 py-2">EPI</th><th className="px-3 py-2">CA</th><th className="px-3 py-2">Quantidade</th></tr>
        </thead>
        <tbody>
          {itens.map((item, indice) => (
            <tr key={item.id ?? indice} className="border-t border-doc-line"><td className="px-3 py-2 text-doc-muted">{item.codigo_item ?? "—"}</td><td className="break-words px-3 py-2 font-medium">{item.descricao_item ?? "—"}</td><td className="px-3 py-2">{item.ca ?? "Não registrado"}</td><td className="px-3 py-2">{formatarQuantidade(item.quantidade ?? 0, item.unidade)}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Confirmacao({ evidencia, arquivoUrl }: { evidencia: EvidenciaDocumento; arquivoUrl: string | undefined }) {
  const fisica = evidencia.tipo_evidencia === "FICHA_FISICA";
  return (
    <div>
      <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-doc-muted">Confirmação registrada</p>
      <div className="flex h-32 items-center justify-center rounded-lg border border-doc-line bg-doc-paper p-3">
        <div className="text-center">
          {fisica ? <FileCheck2 className="mx-auto size-6 text-doc-physical" /> : <CheckCircle2 className="mx-auto size-6 text-doc-digital" />}
          <p className="mt-2 text-xs font-medium text-doc-ink">{fisica ? "Assinatura manual em ficha física" : "Biometria facial + confirmação eletrônica"}</p>
          <p className="mt-1 text-[9px] text-doc-muted">{fisica ? evidencia.arquivo_nome ?? "Ficha anexada" : "Sem assinatura desenhada."}</p>
          {fisica && arquivoUrl && (
            <a className="no-print mt-2 inline-flex items-center gap-1 text-[9px] font-medium text-doc-brand underline" href={arquivoUrl} target="_blank" rel="noreferrer">Abrir ficha anexada <ExternalLink className="size-3" /></a>
          )}
        </div>
      </div>
      <p className="mt-1 break-all font-mono text-[8px] text-doc-muted">{evidencia.protocolo}</p>
    </div>
  );
}

function EstadoDocumento({ titulo, texto, erro = false }: { titulo: string; texto: string; erro?: boolean }) {
  return (
    <div role={erro ? "alert" : "status"} className="space-y-3">
      <div className={`rounded-lg border p-4 ${erro ? "border-destructive/30 bg-destructive/5" : "bg-muted/40"}`}>
        <p className={`font-semibold ${erro ? "text-destructive" : "text-foreground"}`}>{titulo}</p>
        <p className="mt-1 text-sm text-muted-foreground">{texto}</p>
      </div>
      <Button asChild variant="outline" size="sm"><Link to="/documentos">Voltar para documentos</Link></Button>
    </div>
  );
}

function Titulo({ titulo }: { titulo: string }) {
  return <h2 className="mb-3 border-l-4 border-doc-brand pl-3 text-sm font-bold uppercase tracking-wide text-doc-ink">{titulo}</h2>;
}

function Campo({ rotulo, valor, mono = false }: { rotulo: string; valor: string; mono?: boolean }) {
  return (
    <div className="min-w-0">
      <p className="text-[9px] font-bold uppercase tracking-wide text-doc-muted">{rotulo}</p>
      <p className={`mt-0.5 break-words text-doc-ink ${mono ? "break-all font-mono text-[9px]" : "font-medium"}`}>{valor}</p>
    </div>
  );
}
