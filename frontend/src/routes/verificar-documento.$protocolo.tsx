import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, FileCheck2, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/verificar-documento/$protocolo")({
  head: () => ({
    meta: [
      { title: "Verificar documento · MCM" },
      { name: "description", content: "Verificação pública do protocolo de documento de EPI MCM." },
      { property: "og:title", content: "Verificar documento · MCM" },
      { property: "og:description", content: "Verificação pública do protocolo de documento de EPI MCM." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: VerificarDocumento,
});

function VerificarDocumento() {
  const { protocolo } = Route.useParams();
  const { data, isLoading, error } = useQuery({
    queryKey: ["verificar-documento-publico", protocolo],
    queryFn: async () => {
      const { data: retorno, error: erro } = await supabase.rpc("verificar_documento_epi_publico", { _protocolo: protocolo });
      if (erro) throw erro;
      return retorno?.[0] ?? null;
    },
  });

  return (
    <main className="min-h-screen bg-muted/40 px-4 py-10">
      <div className="mx-auto max-w-xl overflow-hidden rounded-2xl border bg-background shadow-panel">
        <div className="border-b-4 border-primary p-6">
          <div className="flex items-center gap-3"><FileCheck2 className="size-6 text-primary" /><div><h1 className="text-xl font-semibold">Verificação de documento MCM</h1><p className="text-sm text-muted-foreground">Consulta técnica sem exposição de dados pessoais</p></div></div>
        </div>
        <div className="space-y-5 p-6">
          {isLoading && <p className="text-sm text-muted-foreground">Verificando emissão...</p>}
          {error && <EstadoErro titulo="Não foi possível verificar" texto="A consulta técnica falhou. Tente novamente." />}
          {!isLoading && !error && data?.encontrado === false && <EstadoErro titulo="Documento não encontrado" texto="O protocolo informado não foi localizado na Central de EPIs MCM." />}
          {!isLoading && !error && data?.encontrado && (
            <>
              {data.status === "CONTEM_ACEITE_INVALIDADO" ? (
                <div className="flex gap-3 rounded-xl border border-warning/40 bg-warning/10 p-4">
                  <AlertTriangle className="mt-0.5 size-5 shrink-0 text-warning-foreground" />
                  <div>
                    <p className="font-semibold text-warning-foreground">Documento histórico com aceite posteriormente invalidado</p>
                    <p className="mt-1 text-sm text-foreground">
                      A emissão permanece íntegra, porém {data.aceites_invalidos === 1 ? "1 aceite vinculado foi invalidado" : `${data.aceites_invalidos} aceites vinculados foram invalidados`} após a geração. Consulte o SMS da MCM para a versão vigente.
                    </p>
                  </div>
                </div>
              ) : (
                <div className={`flex gap-3 rounded-xl border p-4 ${data.integro ? "border-success/30 bg-success/5" : "border-destructive/30 bg-destructive/5"}`}>
                  {data.integro ? <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" /> : <AlertTriangle className="mt-0.5 size-5 shrink-0 text-destructive" />}
                  <div><p className={`font-semibold ${data.integro ? "text-success" : "text-destructive"}`}>{data.integro ? "Emissão reconhecida e íntegra" : "Divergência de integridade"}</p><p className="mt-1 text-sm text-foreground">Esta consulta confirma o registro técnico da emissão. Nenhum dado do colaborador é exibido publicamente.</p></div>
                </div>
              )}
              <dl className="grid gap-4 rounded-xl border p-4 text-sm sm:grid-cols-2">
                <Dado rotulo="Protocolo" valor={data.protocolo} mono />
                <Dado rotulo="Tipo" valor={data.tipo === "COMPROVANTE_ACEITE" ? "Comprovante de entrega de EPI" : "Ficha de EPI consolidada"} />
                <Dado rotulo="Emitido em" valor={data.gerado_em ? new Date(data.gerado_em).toLocaleString("pt-BR") : "—"} />
                <Dado
                  rotulo="Status técnico"
                  valor={data.status === "CONTEM_ACEITE_INVALIDADO" ? "Histórico - contém aceite invalidado" : data.status}
                />
                <Dado rotulo="Impressão digital" valor={data.hash_documento ?? "—"} mono classe="sm:col-span-2" />
              </dl>
              <div className="flex gap-2 rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground"><ShieldCheck className="mt-0.5 size-4 shrink-0" /><p>O código confirma a emissão registrada e a integridade dos dados derivados. O aceite eletrônico original permanece como evidência primária no ambiente autenticado da MCM.</p></div>
            </>
          )}
          <Button asChild variant="outline"><Link to="/">Voltar à Central de EPIs</Link></Button>
        </div>
      </div>
    </main>
  );
}

function EstadoErro({ titulo, texto }: { titulo: string; texto: string }) {
  return <div className="flex gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4"><AlertTriangle className="mt-0.5 size-5 shrink-0 text-destructive" /><div><p className="font-semibold text-destructive">{titulo}</p><p className="mt-1 text-sm">{texto}</p></div></div>;
}

function Dado({ rotulo, valor, mono = false, classe = "" }: { rotulo: string; valor: string; mono?: boolean; classe?: string }) {
  return <div className={classe}><dt className="text-xs text-muted-foreground">{rotulo}</dt><dd className={`mt-1 break-all ${mono ? "font-mono text-xs" : "font-medium"}`}>{valor}</dd></div>;
}
