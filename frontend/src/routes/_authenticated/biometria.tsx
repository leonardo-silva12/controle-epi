import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { ScanFace, Search, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

import { QueryState, QueryTableState } from "@/components/query-state";
import { useUiMutation } from "@/hooks/use-ui-mutation";
import { OperationFeedback } from "@/components/operation-feedback";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSessao } from "@/hooks/use-sessao";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/biometria")({
  head: () => ({
    meta: [
      { title: "Biometria · Central de EPIs MCM" },
      { property: "og:title", content: "Biometria · Central de EPIs MCM" },
      { property: "og:description", content: "Configuração e participantes do piloto de biometria facial." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "description", content: "Configuração e participantes do piloto de biometria facial." },
    ],
  }),
  component: Biometria,
});

type ConfigBiometria = {
  id: number;
  modo: "DESATIVADA" | "PILOTO_DEMO" | "PROVEDOR_REAL";
  provedor: string;
  exigir_para_aceite: boolean;
  exigir_prova_vida: boolean;
  validade_verificacao_segundos: number;
  updated_at: string;
};

type CadastroBiometria = {
  id: string;
  colaborador_id: string;
  status: string;
  provedor: string;
  provider_subject_id: string | null;
  habilitado_em: string;
  revogado_em: string | null;
};

type ModoPainel = "DESATIVADA" | "PILOTO_DEMO" | "LOCAL_INTEGRADO";

function Biometria() {
  const { data: sessao, isLoading: carregandoSessao } = useSessao();
  const queryClient = useQueryClient();
  const [busca, setBusca] = useState("");

  const configQuery = useQuery<ConfigBiometria | null>({
    queryKey: ["biometria-config"],
    queryFn: async () => {
      const { data, error } = await supabase.from("biometria_config").select("*").eq("id", 1).maybeSingle();
      if (error) throw error;
      return data as ConfigBiometria | null;
    },
    enabled: sessao?.perfil === "QSMS_ADMIN",
  });

  const colaboradoresQuery = useQuery({
    queryKey: ["biometria-colaboradores"],
    queryFn: async () => {
      const [{ data: pessoas, error: erroPessoas }, { data: cadastros, error: erroCadastros }] = await Promise.all([
        supabase.from("colaboradores").select("id, re, nome, funcao, ativo, obras(nome)").eq("ativo", true).order("nome"),
        supabase.from("biometria_cadastros").select("id, colaborador_id, status, provedor, provider_subject_id, habilitado_em, revogado_em"),
      ]);
      if (erroPessoas) throw erroPessoas;
      if (erroCadastros) throw erroCadastros;
      const porColaborador = new Map((cadastros as CadastroBiometria[] | null ?? []).map((item) => [item.colaborador_id, item]));
      return (pessoas ?? []).map((pessoa) => ({ ...pessoa, biometria: porColaborador.get(pessoa.id) ?? null }));
    },
    enabled: sessao?.perfil === "QSMS_ADMIN",
  });

  const config = configQuery.status === "success" ? configQuery.data : undefined;
  const colaboradores = colaboradoresQuery.status === "success" ? colaboradoresQuery.data : undefined;

  const configurar = useUiMutation({
    mutationFn: async (modo: ModoPainel) => {
      if (modo === "LOCAL_INTEGRADO") {
        const { error } = await supabase.rpc("configurar_biometria_local_piloto", {
          _validade_verificacao_segundos: 600,
        });
        if (error) throw error;
        return;
      }
      const { error } = await supabase.rpc("configurar_biometria_piloto", {
        _modo: modo,
        _provedor: "DEMO_LOCAL",
        _exigir_para_aceite: false,
        _validade_verificacao_segundos: 600,
      });
      if (error) throw error;
    },
    onSuccess: async (_, modo) => {
      const mensagem = modo === "LOCAL_INTEGRADO"
        ? "Piloto local integrado habilitado, em homologação. Cada retirada digital exige sua própria verificação válida antes da confirmação."
        : modo === "PILOTO_DEMO"
          ? "Modo de demonstração habilitado — não utilizar para confirmar entregas reais."
          : "Biometria desativada.";
      toast.success(mensagem);
      await queryClient.invalidateQueries({ queryKey: ["biometria-config"] });
    },
    onError: () => toast.error("Não foi possível confirmar o resultado. Consulte o estado atual no sistema antes de tentar novamente."),
  });

  const alterarParticipacao = useUiMutation({
    mutationFn: async ({ colaboradorId, ativo }: { colaboradorId: string; ativo: boolean }) => {
      const { error } = await supabase.rpc("definir_participacao_biometria", {
        _colaborador_id: colaboradorId,
        _ativo: ativo,
      });
      if (error) throw error;
    },
    onSuccess: async (_, variaveis) => {
      toast.success(variaveis.ativo ? "Colaborador incluído no piloto." : "Participação no piloto revogada.");
      await queryClient.invalidateQueries({ queryKey: ["biometria-colaboradores"] });
    },
    onError: () => toast.error("Não foi possível confirmar o resultado. Consulte o estado atual no sistema antes de tentar novamente."),
  });

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return colaboradores ?? [];
    return (colaboradores ?? []).filter((pessoa) =>
      [pessoa.nome, pessoa.re, pessoa.funcao, pessoa.obras?.nome]
        .filter(Boolean)
        .some((valor) => String(valor).toLowerCase().includes(termo)),
    );
  }, [busca, colaboradores]);

  if (carregandoSessao) return null;
  if (!sessao || sessao.perfil !== "QSMS_ADMIN") return <Navigate to="/retiradas" replace />;

  const localAtivo = config?.modo === "PROVEDOR_REAL" && config.provedor === "MCM_LOCAL_PILOTO";
  const demoAtivo = config?.modo === "PILOTO_DEMO";
  const algumPilotoAtivo = localAtivo || demoAtivo;
  const participantes = (colaboradores ?? []).filter((item) => item.biometria?.status === "PARTICIPANTE_PILOTO" || item.biometria?.status === "ATIVO").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Biometria facial</h1>
        <p className="text-sm text-muted-foreground">Controle do piloto de interface e da integração com o motor biométrico local.</p>
      </div>

      <div className="flex gap-3 rounded-xl border border-warning/30 bg-warning/10 p-4 text-sm">
        <ShieldAlert className="mt-0.5 size-5 shrink-0" />
        <div>
          <p className="font-semibold text-foreground">O motor local integrado continua sendo um piloto</p>
          <p className="mt-1 text-muted-foreground">Ele faz comparação facial 1:1 e antifraude experimental, ainda em homologação. Cada retirada digital exige verificação biométrica própria e válida; a aprovação da identidade não conclui a retirada. Serviço conectado não significa reconhecimento homologado. A contingência física usa ficha assinada e registro posterior da evidência em fluxo separado. O antifraude não é prova de vida certificada.</p>
        </div>
      </div>

      {demoAtivo && <p role="status" className="flex items-start gap-2 text-sm font-medium text-warning-foreground"><ShieldAlert aria-hidden="true" className="size-5 shrink-0" />Modo de demonstração — não utilizar para confirmar entregas reais.</p>}

      <section className="space-y-4 rounded-xl border bg-card p-5 shadow-panel">
        <div className="flex items-center gap-2">
          <ScanFace className="size-5 text-primary" />
          <h2 className="font-semibold text-foreground">Modo biométrico</h2>
        </div>
        <OperationFeedback operation={configurar} pending="Atualizando configuração..." />
      <QueryState query={configQuery} />
        {configQuery.status === "success" && <p className="text-sm text-muted-foreground">
          Atual: <strong className="text-foreground">{localAtivo ? "Piloto local integrado" : demoAtivo ? "Modo de demonstração" : config?.modo === "PROVEDOR_REAL" ? "Provedor configurado não disponível nesta versão" : config?.modo === "DESATIVADA" ? "Desativado" : "Configuração não disponível"}</strong> · Provedor: {config?.provedor ?? "—"}{colaboradoresQuery.status === "success" && <> · Participantes: {participantes}</>}
        </p>}
        {configQuery.status === "success" && config && <p className="text-xs text-muted-foreground">Validade da verificação: {Math.round(config.validade_verificacao_segundos / 60)} minutos.</p>}
        <div className="flex flex-wrap gap-2">
          <Button disabled={configQuery.status !== "success" || !config || configurar.isPending || alterarParticipacao.isPending || localAtivo} onClick={() => configurar.mutate("LOCAL_INTEGRADO")}>Usar piloto local integrado</Button>
          <Button variant="outline" disabled={configQuery.status !== "success" || !config || configurar.isPending || alterarParticipacao.isPending || demoAtivo} onClick={() => configurar.mutate("PILOTO_DEMO")}>Usar apenas demonstração</Button>
          <Button variant="ghost" disabled={configQuery.status !== "success" || !config || configurar.isPending || alterarParticipacao.isPending || config?.modo === "DESATIVADA"} onClick={() => configurar.mutate("DESATIVADA")}>Desativar</Button>
        </div>
      </section>

      <section className="space-y-4 rounded-xl border bg-card p-5 shadow-panel">
        <div>
          <h2 className="font-semibold text-foreground">Participantes do piloto</h2>
          <p className="text-xs text-muted-foreground">Escolha poucos colaboradores de teste. No modo local, a referência facial continua somente na memória da estação que executa o serviço biométrico.</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder="Buscar por nome, R.E., função ou obra" value={busca} onChange={(event) => setBusca(event.target.value)} />
        </div>

        <OperationFeedback operation={alterarParticipacao} pending="Atualizando participação..." />
      <div className="overflow-hidden rounded-lg border">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Colaborador</th>
                  <th className="px-4 py-3">Função</th>
                  <th className="px-4 py-3">Obra</th>
                  <th className="px-4 py-3">Situação</th>
                  <th className="px-4 py-3 text-right">Ação</th>
                </tr>
              </thead>
              <tbody>
                <QueryTableState columns={5} query={colaboradoresQuery} empty={filtrados.length === 0} filtered={Boolean(busca.trim())} />
                {colaboradoresQuery.status === "success" && filtrados.map((pessoa) => {
                  const ativo = pessoa.biometria?.status === "PARTICIPANTE_PILOTO" || pessoa.biometria?.status === "ATIVO";
                  return (
                    <tr key={pessoa.id} className="border-t">
                      <td className="px-4 py-3"><p className="font-medium text-foreground">{pessoa.nome}</p><p className="text-xs text-muted-foreground">R.E. {pessoa.re}</p></td>
                      <td className="px-4 py-3">{pessoa.funcao ?? "—"}</td>
                      <td className="px-4 py-3">{pessoa.obras?.nome ?? "—"}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2 py-1 text-xs font-medium ${ativo ? "bg-warning/15 text-warning-foreground" : "bg-muted text-muted-foreground"}`}>
                          {ativo ? "Participante piloto" : pessoa.biometria?.status === "REVOGADO" ? "Revogado" : "Não incluído"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button size="sm" variant={ativo ? "outline" : "default"} disabled={configQuery.status !== "success" || colaboradoresQuery.status !== "success" || configurar.isPending || alterarParticipacao.isPending || !algumPilotoAtivo} onClick={() => alterarParticipacao.mutate({ colaboradorId: pessoa.id, ativo: !ativo })}>
                          {alterarParticipacao.isPending ? "Atualizando participação..." : ativo ? "Retirar do piloto" : "Incluir no piloto"}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
