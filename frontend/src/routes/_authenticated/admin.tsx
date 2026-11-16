import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import * as XLSX from "xlsx";

import { ImportacaoFeedback, type ResultadoImportacao } from "@/components/importacao-feedback";
import { QueryState, QueryTableState } from "@/components/query-state";
import { useUiMutation } from "@/hooks/use-ui-mutation";
import { OperationFeedback } from "@/components/operation-feedback";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useSessao } from "@/hooks/use-sessao";
import { supabase } from "@/integrations/supabase/client";
import { SEVERIDADES } from "@/lib/periodicidade";
import { avaliarTelefone, formatarTelefone } from "@/lib/telefone";

type Aba = "colaboradores" | "obras" | "periodicidade" | "acessos";


type PeriodicidadeForm = {
  codigo_item: string;
  descricao_item: string;
  severidade_1_dias: string;
  severidade_2_dias: string;
  severidade_3_dias: string;
  severidade_4_dias: string;
  severidade_5_dias: string;
};

const PERIODICIDADE_VAZIA: PeriodicidadeForm = {
  codigo_item: "",
  descricao_item: "",
  severidade_1_dias: "",
  severidade_2_dias: "",
  severidade_3_dias: "",
  severidade_4_dias: "",
  severidade_5_dias: "",
};

type LinhaImportacao = {
  indice: number;
  re: string;
  nome: string;
  funcao: string;
  obra: string;
  cc: string;
  telefoneOriginal: string;
  telefoneNormalizado: string;
  telefoneValido: boolean;
  duplicado: boolean;
  camposAusentes: string[];
  importavel: boolean;
};

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { property: "og:title", content: "Administração · Central de EPIs MCM" },
      { property: "og:description", content: "Cadastros e acessos da Central de EPIs MCM." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Administração · Central de EPIs MCM" },
      {
        name: "description",
        content: "Cadastros e acessos da Central de EPIs MCM.",
      },
    ],
  }),
  component: Admin,
});

function normalizarChave(valor: string) {
  return valor
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function lerCampo(linha: Record<string, unknown>, aliases: string[]) {
  const aliasesNormalizados = new Set(aliases.map(normalizarChave));
  const chave = Object.keys(linha).find((k) => aliasesNormalizados.has(normalizarChave(k)));
  if (!chave) return "";
  const valor = linha[chave];
  return valor == null ? "" : String(valor).trim();
}

function analisarPlanilha(dados: Record<string, unknown>[]): LinhaImportacao[] {
  const linhasBase = dados
    .map((linha, i) => ({
      indice: i + 2,
      re: lerCampo(linha, ["R.E.", "RE", "R E"]),
      nome: lerCampo(linha, ["Nome"]),
      funcao: lerCampo(linha, ["Função", "Funcao"]),
      obra: lerCampo(linha, ["Obra"]),
      cc: lerCampo(linha, ["CC", "Centro de Custo", "Centro Custo"]),
      telefoneOriginal: lerCampo(linha, ["Telefone", "Celular", "WhatsApp"]),
    }))
    // Só considera linhas cujo R.E. seja realmente um identificador numérico.
    // Isso elimina observações/rodapés que eventualmente ocupem a primeira coluna da planilha.
    .filter((linha) => /^\d+$/.test(linha.re));

  const contagemRe = new Map<string, number>();
  for (const linha of linhasBase) {
    contagemRe.set(linha.re, (contagemRe.get(linha.re) ?? 0) + 1);
  }

  return linhasBase.map((linha) => {
    const telefone = avaliarTelefone(linha.telefoneOriginal);
    const camposAusentes = [
      !linha.re ? "R.E." : "",
      !linha.nome ? "Nome" : "",
      !linha.obra ? "Obra" : "",
    ].filter(Boolean);
    const duplicado = (contagemRe.get(linha.re) ?? 0) > 1;

    return {
      ...linha,
      telefoneNormalizado: telefone.normalizado,
      telefoneValido: telefone.valido,
      duplicado,
      camposAusentes,
      importavel: camposAusentes.length === 0 && !duplicado,
    };
  });
}

function Admin() {
  const { data: sessao, isLoading } = useSessao();
  const [aba, setAba] = useState<Aba>("colaboradores");
  const [operacaoPendente, setOperacaoPendente] = useState(false);

  if (isLoading) return null;
  if (!sessao || sessao.perfil !== "QSMS_ADMIN") return <Navigate to="/retiradas" replace />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Administração</h1>
        <p className="text-sm text-muted-foreground">Cadastros essenciais da Central</p>
      </div>

      <div className="flex flex-wrap gap-2 border-b pb-3">
        <Button
          variant={aba === "colaboradores" ? "default" : "outline"}
          size="sm"
          disabled={operacaoPendente}
          onClick={() => setAba("colaboradores")}
        >
          Colaboradores
        </Button>
        <Button
          variant={aba === "obras" ? "default" : "outline"}
          size="sm"
          disabled={operacaoPendente}
          onClick={() => setAba("obras")}
        >
          Obras
        </Button>
        <Button
          variant={aba === "periodicidade" ? "default" : "outline"}
          size="sm"
          disabled={operacaoPendente}
          onClick={() => setAba("periodicidade")}
        >
          Periodicidade
        </Button>
        <Button
          variant={aba === "acessos" ? "default" : "outline"}
          size="sm"
          disabled={operacaoPendente}
          onClick={() => setAba("acessos")}
        >
          Acessos
        </Button>
      </div>

      {aba === "colaboradores" && <AdministrarColaboradores onPending={setOperacaoPendente} />}
      {aba === "obras" && <AdministrarObras onPending={setOperacaoPendente} />}
      {aba === "periodicidade" && <AdministrarPeriodicidade onPending={setOperacaoPendente} />}
      {aba === "acessos" && <AdministrarAcessos usuarioAtualId={sessao.userId} onPending={setOperacaoPendente} />}
    </div>
  );
}

function AdministrarColaboradores({ onPending }: { onPending: (pending: boolean) => void }) {
  const queryClient = useQueryClient();
  const [arquivoNome, setArquivoNome] = useState("");
  const [linhas, setLinhas] = useState<LinhaImportacao[]>([]);
  const [arquivoSelecionado, setArquivoSelecionado] = useState("");
  const [erroArquivo, setErroArquivo] = useState(false);
  const [resultadoImportacao, setResultadoImportacao] = useState<ResultadoImportacao | null>(null);

  const colaboradoresQuery = useQuery({
    queryKey: ["admin-colaboradores"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("colaboradores")
        .select("id, re, nome, funcao, cc, telefone, ativo, obras(nome)")
        .order("nome");
      if (error) throw error;
      return data;
    },
  });

  const { data: colaboradores } = colaboradoresQuery;

  const resumo = useMemo(
    () => ({
      total: linhas.length,
      validos: linhas.filter((l) => l.importavel).length,
      telefonesInvalidos: linhas.filter((l) => !l.telefoneValido).length,
      duplicados: linhas.filter((l) => l.duplicado).length,
      ausentes: linhas.filter((l) => l.camposAusentes.length > 0).length,
    }),
    [linhas],
  );

  async function escolherArquivo(file?: File) {
    if (!file || importar.isDispatching()) return;
    setArquivoSelecionado(file.name);
    setErroArquivo(false);
    setResultadoImportacao(null);
    importar.reset();
    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const primeiraAba = workbook.SheetNames[0];
      if (!primeiraAba) throw new Error("A planilha não possui abas.");
      const sheet = workbook.Sheets[primeiraAba];
      if (!sheet) throw new Error("Não foi possível ler a primeira aba da planilha.");
      const dados = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
      const analisadas = analisarPlanilha(dados);
      if (analisadas.length === 0) {
        throw new Error("Nenhum registro com R.E. foi encontrado.");
      }
      setArquivoNome(file.name);
      setLinhas(analisadas);
    } catch (erro) {
      setArquivoNome("");
      setLinhas([]);
      setErroArquivo(true);
      toast.error("Não foi possível analisar o arquivo. Confira o formato, a primeira aba e o layout da planilha.");
    }
  }

  const importar = useUiMutation({
    mutationFn: async () => {
      const importaveis = linhas.filter((l) => l.importavel);
      if (importaveis.length === 0) throw new Error("Não há registros válidos para importar.");

      const { data: obrasAtuais, error: erroObras } = await supabase
        .from("obras")
        .select("id, nome");
      if (erroObras) throw erroObras;

      const mapaObras = new Map(
        (obrasAtuais ?? []).map((obra) => [normalizarChave(obra.nome), obra] as const),
      );
      const nomesNovos = Array.from(new Set(importaveis.map((l) => l.obra))).filter(
        (nome) => !mapaObras.has(normalizarChave(nome)),
      );

      if (nomesNovos.length > 0) {
        const { data: criadas, error } = await supabase
          .from("obras")
          .insert(nomesNovos.map((nome) => ({ nome })))
          .select("id, nome");
        if (error) throw error;
        for (const obra of criadas ?? []) mapaObras.set(normalizarChave(obra.nome), obra);
      }

      const registros = importaveis.map((linha) => {
        const obra = mapaObras.get(normalizarChave(linha.obra));
        if (!obra) throw new Error(`Não foi possível localizar a obra: ${linha.obra}`);
        return {
          re: linha.re,
          nome: linha.nome,
          funcao: linha.funcao || null,
          obra_id: obra.id,
          cc: linha.cc || null,
          telefone: linha.telefoneNormalizado || null,
          ativo: true,
        };
      });

      const { error } = await supabase.from("colaboradores").upsert(registros, {
        onConflict: "re",
      });
      if (error) throw error;
      return registros.length;
    },
    onSuccess: (quantidade) => {
      setResultadoImportacao({ enviados: quantidade });
      toast.success("Envio confirmado globalmente. Confira o resumo da importação.");
      setArquivoNome("");
      setLinhas([]);
      queryClient.invalidateQueries({ queryKey: ["admin-colaboradores"] });
      queryClient.invalidateQueries({ queryKey: ["obras"] });
      queryClient.invalidateQueries({ queryKey: ["admin-obras"] });
    },
    onError: () =>
      toast.error("Resultado não confirmado. Confira os cadastros existentes antes de repetir a importação."),
  });

  const pending = importar.isPending;
  useEffect(() => { onPending(pending); }, [pending, onPending]);

  return (
    <div className="space-y-6">
      <section className="min-w-0 border-b pb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-semibold text-foreground">Importar colaboradores</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Layout: R.E. | Nome | Função | Obra | CC | Telefone
            </p>
          </div>
          <div className="w-full sm:w-auto">
            <Label htmlFor="arquivo-colaboradores" className="sr-only">
              Planilha de colaboradores
            </Label>
            <Input
              id="arquivo-colaboradores"
              disabled={importar.isPending}
              type="file"
              accept=".xlsx,.xls"
              aria-describedby="orientacao-arquivo"
              className="min-w-0 max-w-full"
              onChange={(e) => escolherArquivo(e.target.files?.[0])}
            />
          </div>
        </div>

        <p id="orientacao-arquivo" className="mt-3 break-words text-sm text-muted-foreground">
          {!arquivoSelecionado ? "Selecione uma planilha de colaboradores (.xlsx ou .xls)." : `Arquivo selecionado: ${arquivoSelecionado}`}
        </p>
        {erroArquivo && <div role="alert" className="mt-3 space-y-1 border-l-2 border-destructive p-3 text-sm">
          <p className="font-medium">Arquivo não analisado</p>
          <p>Confira o formato, a primeira aba e o layout. Nenhum registro com R.E. numérico pode ter sido reconhecido. A seleção do arquivo não grava cadastros.</p>
        </div>}
        <ImportacaoFeedback status={importar.status} resultado={resultadoImportacao} />

        {linhas.length > 0 && (
          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap gap-3 text-sm">
              <ResumoImportacao rotulo="Linhas reconhecidas" valor={resumo.total} />
              <ResumoImportacao rotulo="Importáveis na prévia" valor={resumo.validos} />
              <ResumoImportacao rotulo="Não importáveis" valor={resumo.total - resumo.validos} alerta />
              <ResumoImportacao rotulo="Telefone inválido (não bloqueia)" valor={resumo.telefonesInvalidos} alerta />
              <ResumoImportacao rotulo="Linhas com R.E. duplicado" valor={resumo.duplicados} alerta />
              <ResumoImportacao rotulo="Campos ausentes" valor={resumo.ausentes} alerta />
            </div>
            <p className="break-words text-xs text-muted-foreground">Prévia local: {arquivoNome}. Ainda não representa cadastros gravados.</p>
            <p className="text-sm text-muted-foreground">Linhas sem R.E. numérico são ignoradas antes da prévia e não têm contagem disponível. Duplicidades e campos ausentes podem ocorrer na mesma linha; as contagens não devem ser somadas.</p>
            <p className="text-sm text-muted-foreground">R.E. duplicado na planilha ou Nome/Obra ausentes impedem o envio da linha. Telefone inválido é apenas um aviso. R.E. já cadastrado é atualizado; obras ausentes podem ser criadas durante a importação.</p>

            <div className="max-h-80 overflow-auto rounded-lg border">
              <table aria-label="Prévia local da importação" className="block w-full text-sm sm:table">
                <thead className="sticky top-0 hidden bg-muted text-left text-xs uppercase text-muted-foreground sm:table-header-group">
                  <tr>
                    <th className="px-3 py-2">R.E.</th>
                    <th className="px-3 py-2">Nome</th>
                    <th className="px-3 py-2">Obra</th>
                    <th className="px-3 py-2">Telefone</th>
                    <th className="px-3 py-2">Situação</th>
                  </tr>
                </thead>
                <tbody className="block sm:table-row-group">
                  {linhas.map((linha) => {
                    const avisos = [
                      linha.duplicado ? "R.E. duplicado" : "",
                      linha.camposAusentes.length ? `Falta: ${linha.camposAusentes.join(", ")}` : "",
                      !linha.telefoneValido ? "Telefone inválido" : "",
                    ].filter(Boolean);
                    return (
                      <tr key={`${linha.indice}-${linha.re}`} className="grid min-w-0 grid-cols-1 border-t sm:table-row">
                        <td className="block min-w-0 break-words px-3 py-2 font-medium sm:table-cell"><span className="mr-2 text-muted-foreground sm:hidden">R.E.</span>{linha.re}</td>
                        <td className="block min-w-0 break-words px-3 py-2 sm:table-cell"><span className="mr-2 text-muted-foreground sm:hidden">Nome</span>{linha.nome || "—"}</td>
                        <td className="block min-w-0 break-words px-3 py-2 sm:table-cell"><span className="mr-2 text-muted-foreground sm:hidden">Obra</span>{linha.obra || "—"}</td>
                        <td className="block min-w-0 break-words px-3 py-2 sm:table-cell"><span className="mr-2 text-muted-foreground sm:hidden">Telefone</span>
                          {linha.telefoneValido
                            ? formatarTelefone(linha.telefoneNormalizado)
                            : linha.telefoneOriginal || "—"}
                        </td>
                        <td className="block min-w-0 break-words px-3 py-2 sm:table-cell">
                          <span
                            className={
                              !linha.importavel
                                ? "font-medium text-destructive"
                                : "font-medium text-foreground"
                            }
                          >
                            {linha.importavel ? "Importável" : "Não será enviada"}{avisos.length ? ` · ${avisos.join(" · ")}` : ""}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <Button
                variant="outline"
                disabled={importar.isPending}
                onClick={() => {
                  if (importar.isDispatching()) return;
                  setArquivoNome("");
                  setLinhas([]);
                  setArquivoSelecionado("");
                  setErroArquivo(false);
                }}
              >
                Cancelar
              </Button>
              <Button
                onClick={() => importar.mutate()}
                disabled={importar.isPending || resumo.validos === 0}
              >
                {importar.isPending ? "Enviando importação..." : `Importar ${resumo.validos} registro(s)`}
              </Button>
            </div>
          </div>
        )}
      </section>

      <section className="overflow-hidden rounded-xl border bg-card shadow-panel">
        <div className="border-b px-5 py-4">
          <h2 className="font-semibold text-foreground">Colaboradores cadastrados</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3">R.E.</th>
                <th className="px-4 py-3">Nome</th>
                <th className="px-4 py-3">Função</th>
                <th className="px-4 py-3">Obra</th>
                <th className="px-4 py-3">CC</th>
                <th className="px-4 py-3">Telefone</th>
              </tr>
            </thead>
            <tbody>
              <QueryTableState columns={6} query={colaboradoresQuery} empty={(colaboradores ?? []).length === 0} />
              {(colaboradoresQuery.isSuccess ? colaboradores ?? [] : []).map((colaborador) => {
                const telefone = avaliarTelefone(colaborador.telefone);
                return (
                  <tr key={colaborador.id} className="border-t">
                    <td className="px-4 py-3 font-medium">{colaborador.re}</td>
                    <td className="px-4 py-3">{colaborador.nome}</td>
                    <td className="px-4 py-3">{colaborador.funcao ?? "—"}</td>
                    <td className="px-4 py-3">{colaborador.obras?.nome ?? "—"}</td>
                    <td className="px-4 py-3">{colaborador.cc ?? "—"}</td>
                    <td className="px-4 py-3">
                      <span className={telefone.valido ? "" : "text-amber-700"}>
                        {formatarTelefone(colaborador.telefone)}
                        {!telefone.valido && colaborador.telefone ? " · inválido" : ""}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function ResumoImportacao({
  rotulo,
  valor,
  alerta = false,
}: {
  rotulo: string;
  valor: number;
  alerta?: boolean;
}) {
  return (
    <div className={`min-w-0 break-words rounded-lg border px-3 py-2 ${alerta && valor > 0 ? "bg-warning/10" : "bg-muted/40"}`}>
      <span className="text-muted-foreground">{rotulo}: </span>
      <strong className="text-foreground">{valor}</strong>
    </div>
  );
}

function AdministrarObras({ onPending }: { onPending: (pending: boolean) => void }) {
  const queryClient = useQueryClient();
  const [nome, setNome] = useState("");
  const [severidade, setSeveridade] = useState("");
  const [folhaApdata, setFolhaApdata] = useState("");

  const obrasQuery = useQuery({
    queryKey: ["admin-obras"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("obras")
        .select("id, nome, ativo, severidade, folha_apdata")
        .order("nome");
      if (error) throw error;
      return data;
    },
  });

  const { data: obras } = obrasQuery;

  const criar = useUiMutation({
    mutationFn: async () => {
      const nomeLimpo = nome.trim();
      const severidadeNumero = Number(severidade);
      if (!nomeLimpo) throw new Error("Informe o nome da obra.");
      if (!Number.isInteger(severidadeNumero) || severidadeNumero < 1 || severidadeNumero > 5) {
        throw new Error("Defina a severidade da obra.");
      }
      const { data: existente, error: erroConsulta } = await supabase
        .from("obras")
        .select("id")
        .ilike("nome", nomeLimpo)
        .limit(1);
      if (erroConsulta) throw erroConsulta;
      if ((existente ?? []).length > 0) throw new Error("Esta obra já está cadastrada.");
      const { error } = await supabase.from("obras").insert({
        nome: nomeLimpo,
        severidade: severidadeNumero,
        folha_apdata: folhaApdata.trim() || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setNome("");
      setSeveridade("");
      setFolhaApdata("");
      toast.success("Obra cadastrada.");
      queryClient.invalidateQueries({ queryKey: ["admin-obras"] });
      queryClient.invalidateQueries({ queryKey: ["obras"] });
      queryClient.invalidateQueries({ queryKey: ["retiradas"] });
    },
    onError: () => toast.error("Não foi possível confirmar o resultado. Consulte o estado atual no sistema antes de tentar novamente."),
  });

  const alternar = useUiMutation({
    mutationFn: async ({ id, ativo }: { id: string; ativo: boolean }) => {
      const { error } = await supabase.from("obras").update({ ativo }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-obras"] });
      queryClient.invalidateQueries({ queryKey: ["obras"] });
    },
    onError: () => toast.error("Não foi possível confirmar o resultado. Consulte o estado atual no sistema antes de tentar novamente."),
  });

  const alterarSeveridade = useUiMutation({
    mutationFn: async ({ id, severidade }: { id: string; severidade: number }) => {
      const { error } = await supabase.from("obras").update({ severidade }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Severidade atualizada.");
      queryClient.invalidateQueries({ queryKey: ["admin-obras"] });
      queryClient.invalidateQueries({ queryKey: ["retiradas"] });
      queryClient.invalidateQueries({ queryKey: ["retirada"] });
    },
    onError: () => toast.error("Não foi possível confirmar o resultado. Consulte o estado atual no sistema antes de tentar novamente."),
  });

  const alterarFolhaApdata = useUiMutation({
    mutationFn: async ({ id, folha }: { id: string; folha: string }) => {
      const { error } = await supabase
        .from("obras")
        .update({ folha_apdata: folha.trim() || null })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Folha do Apdata atualizada.");
      queryClient.invalidateQueries({ queryKey: ["admin-obras"] });
    },
    onError: () => toast.error("Não foi possível confirmar o resultado. Consulte o estado atual no sistema antes de tentar novamente."),
  });

  const pending = criar.isPending || alternar.isPending || alterarSeveridade.isPending || alterarFolhaApdata.isPending;
  useEffect(() => { onPending(pending); }, [pending, onPending]);

  return (
    <div className="space-y-5">
      <form
        className="grid gap-3 rounded-xl border bg-card p-5 shadow-panel sm:grid-cols-[1fr_240px_220px_auto] sm:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          criar.mutate();
        }}
      >
        <fieldset disabled={criar.isPending} className="contents">
        <div className="space-y-1.5">
          <Label htmlFor="nova-obra">Nova obra</Label>
          <Input id="nova-obra" placeholder="Nome da obra" value={nome} onChange={(e) => setNome(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Severidade</Label>
          <Select value={severidade} onValueChange={setSeveridade}>
            <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
            <SelectContent>
              {SEVERIDADES.map((item) => <SelectItem key={item.valor} value={String(item.valor)}>{item.rotulo}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="folha-apdata">Folha no Apdata</Label>
          <Input id="folha-apdata" placeholder="Nome/código da Folha" value={folhaApdata} onChange={(e) => setFolhaApdata(e.target.value)} />
        </div>
        <Button type="submit" disabled={criar.isPending}>{criar.isPending ? "Salvando obra..." : "Adicionar"}</Button>
        </fieldset>
      </form>
      <OperationFeedback operation={criar} pending="Salvando obra..." />
      <OperationFeedback operation={alternar} pending="Atualizando obra..." />
      <OperationFeedback operation={alterarSeveridade} pending="Atualizando severidade..." />
      <OperationFeedback operation={alterarFolhaApdata} pending="Atualizando Folha..." />

      <div className="overflow-hidden rounded-xl border bg-card shadow-panel">
        <table className="w-full text-sm">
          <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Obra</th>
              <th className="px-4 py-3">Severidade</th>
              <th className="px-4 py-3">Folha Apdata</th>
              <th className="px-4 py-3 text-right">Ativa</th>
            </tr>
          </thead>
          <tbody>
            <QueryTableState columns={4} query={obrasQuery} empty={(obras ?? []).length === 0} />
            {(obrasQuery.isSuccess ? obras ?? [] : []).map((obra) => (
              <tr key={obra.id} className="border-t">
                <td className="px-4 py-3 font-medium">{obra.nome}</td>
                <td className="px-4 py-3">
                  <Select
                    disabled={alterarSeveridade.isPending}
                    value={obra.severidade ? String(obra.severidade) : ""}
                    onValueChange={(valor) => alterarSeveridade.mutate({ id: obra.id, severidade: Number(valor) })}
                  >
                    <SelectTrigger className="w-[220px]"><SelectValue placeholder="Definir severidade" /></SelectTrigger>
                    <SelectContent>
                      {SEVERIDADES.map((item) => <SelectItem key={item.valor} value={String(item.valor)}>{item.rotulo}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </td>
                <td className="px-4 py-3">
                  <Input
                    className="min-w-[180px]"
                    disabled={alterarFolhaApdata.isPending}
                    defaultValue={obra.folha_apdata ?? ""}
                    placeholder="Não mapeada"
                    onBlur={(e) => {
                      const folha = e.currentTarget.value.trim();
                      if (folha !== (obra.folha_apdata ?? "")) alterarFolhaApdata.mutate({ id: obra.id, folha });
                    }}
                  />
                </td>
                <td className="px-4 py-3 text-right">
                  <Switch disabled={alternar.isPending} checked={obra.ativo} onCheckedChange={(ativo) => alternar.mutate({ id: obra.id, ativo })} aria-label={`Alterar status de ${obra.nome}`} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdministrarPeriodicidade({ onPending }: { onPending: (pending: boolean) => void }) {
  const queryClient = useQueryClient();
  const [busca, setBusca] = useState("");
  const [form, setForm] = useState<PeriodicidadeForm>(PERIODICIDADE_VAZIA);
  const [dialogAberto, setDialogAberto] = useState(false);
  const [codigoOriginal, setCodigoOriginal] = useState<string | null>(null);

  const regrasQuery = useQuery({
    queryKey: ["epi-periodicidades"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("epi_periodicidades")
        .select("codigo_item, descricao_item, severidade_1_dias, severidade_2_dias, severidade_3_dias, severidade_4_dias, severidade_5_dias, ativo")
        .eq("ativo", true)
        .order("descricao_item");
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: regras } = regrasQuery;

  const filtradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return regras ?? [];
    return (regras ?? []).filter((regra) =>
      regra.codigo_item.toLowerCase().includes(termo) || regra.descricao_item.toLowerCase().includes(termo),
    );
  }, [busca, regras]);

  const salvar = useUiMutation({
    mutationFn: async () => {
      const codigo = form.codigo_item.trim();
      const descricao = form.descricao_item.trim();
      const periodos = [
        form.severidade_1_dias,
        form.severidade_2_dias,
        form.severidade_3_dias,
        form.severidade_4_dias,
        form.severidade_5_dias,
      ].map(Number);
      if (!codigo || !descricao) throw new Error("Informe código e descrição do EPI.");
      if (periodos.some((valor) => !Number.isInteger(valor) || valor <= 0)) {
        throw new Error("Todos os períodos devem ser informados em dias.");
      }
      if (codigoOriginal && codigoOriginal !== codigo) throw new Error("O código do item não pode ser alterado. Cadastre uma nova regra.");

      const { error } = await supabase.from("epi_periodicidades").upsert({
        codigo_item: codigo,
        descricao_item: descricao,
        severidade_1_dias: periodos[0]!,
        severidade_2_dias: periodos[1]!,
        severidade_3_dias: periodos[2]!,
        severidade_4_dias: periodos[3]!,
        severidade_5_dias: periodos[4]!,
        ativo: true,
      }, { onConflict: "codigo_item" });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(codigoOriginal ? "Periodicidade atualizada." : "Periodicidade cadastrada.");
      setDialogAberto(false);
      setCodigoOriginal(null);
      setForm(PERIODICIDADE_VAZIA);
      queryClient.invalidateQueries({ queryKey: ["epi-periodicidades"] });
      queryClient.invalidateQueries({ queryKey: ["retiradas"] });
      queryClient.invalidateQueries({ queryKey: ["retirada"] });
    },
    onError: () => toast.error("Não foi possível confirmar o resultado. Consulte o estado atual no sistema antes de tentar novamente."),
  });

  function novo() {
    setCodigoOriginal(null);
    setForm(PERIODICIDADE_VAZIA);
    setDialogAberto(true);
  }

  function editar(regra: NonNullable<typeof regras>[number]) {
    setCodigoOriginal(regra.codigo_item);
    setForm({
      codigo_item: regra.codigo_item,
      descricao_item: regra.descricao_item,
      severidade_1_dias: String(regra.severidade_1_dias),
      severidade_2_dias: String(regra.severidade_2_dias),
      severidade_3_dias: String(regra.severidade_3_dias),
      severidade_4_dias: String(regra.severidade_4_dias),
      severidade_5_dias: String(regra.severidade_5_dias),
    });
    setDialogAberto(true);
  }

  const pending = salvar.isPending;
  useEffect(() => { onPending(pending); }, [pending, onPending]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold text-foreground">Periodicidade dos EPIs</h2>
          <p className="text-sm text-muted-foreground">Períodos em dias por grau de severidade da obra.</p>
        </div>
        <Button onClick={novo}>Novo EPI</Button>
      </div>

      <Input className="max-w-md" placeholder="Buscar por código ou EPI" value={busca} onChange={(e) => setBusca(e.target.value)} />

      <div className="overflow-hidden rounded-xl border bg-card shadow-panel">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-3 py-3">Código</th>
                <th className="px-3 py-3">EPI</th>
                <th className="px-3 py-3 text-center">1</th>
                <th className="px-3 py-3 text-center">2</th>
                <th className="px-3 py-3 text-center">3</th>
                <th className="px-3 py-3 text-center">4</th>
                <th className="px-3 py-3 text-center">5</th>
                <th className="px-3 py-3 text-right">Ação</th>
              </tr>
            </thead>
            <tbody>
              <QueryTableState columns={8} query={regrasQuery} empty={filtradas.length === 0} filtered={Boolean(busca.trim())} />
              {(regrasQuery.isSuccess ? filtradas : []).map((regra) => (
                <tr key={regra.codigo_item} className="border-t">
                  <td className="px-3 py-3 text-muted-foreground">{regra.codigo_item}</td>
                  <td className="px-3 py-3 font-medium text-foreground">{regra.descricao_item}</td>
                  {[regra.severidade_1_dias, regra.severidade_2_dias, regra.severidade_3_dias, regra.severidade_4_dias, regra.severidade_5_dias].map((dias, indice) => (
                    <td key={indice} className="px-3 py-3 text-center tabular-nums">{dias} d</td>
                  ))}
                  <td className="px-3 py-3 text-right"><Button size="sm" variant="outline" onClick={() => editar(regra)}>Editar</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">1 Agressivo · 2 Hostil · 3 Moderado · 4 Ameno · 5 Protegido</p>

      <Dialog open={dialogAberto} onOpenChange={(aberto) => !salvar.isDispatching() && setDialogAberto(aberto)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{codigoOriginal ? "Editar periodicidade" : "Novo EPI"}</DialogTitle>
            <DialogDescription>Informe os períodos permitidos para nova retirada, em dias.</DialogDescription>
          </DialogHeader>
          <fieldset disabled={salvar.isPending} className="min-w-0 grid gap-4 py-2">
            <div className="grid gap-1.5 sm:grid-cols-[120px_1fr] sm:items-end">
              <div className="space-y-1.5"><Label htmlFor="periodicidade-codigo">Código</Label><Input id="periodicidade-codigo" value={form.codigo_item} disabled={Boolean(codigoOriginal)} onChange={(e) => setForm((atual) => ({ ...atual, codigo_item: e.target.value }))} /></div>
              <div className="space-y-1.5"><Label htmlFor="periodicidade-descricao">Descrição</Label><Input id="periodicidade-descricao" value={form.descricao_item} onChange={(e) => setForm((atual) => ({ ...atual, descricao_item: e.target.value }))} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {([1, 2, 3, 4, 5] as const).map((nivel) => {
                const chave = `severidade_${nivel}_dias` as const;
                return <div key={nivel} className="space-y-1.5"><Label htmlFor={`periodo-${nivel}`}>Sev. {nivel}</Label><Input id={`periodo-${nivel}`} type="number" min={1} inputMode="numeric" value={form[chave]} onChange={(e) => setForm((atual) => ({ ...atual, [chave]: e.target.value }))} /></div>;
              })}
            </div>
          </fieldset>
          <OperationFeedback operation={salvar} pending="Salvando periodicidade..." />
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogAberto(false)} disabled={salvar.isPending}>Cancelar</Button>
            <Button onClick={() => salvar.mutate()} disabled={salvar.isPending}>{salvar.isPending ? "Salvando..." : "Salvar"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function AdministrarAcessos({ usuarioAtualId, onPending }: { usuarioAtualId: string; onPending: (pending: boolean) => void }) {
  const queryClient = useQueryClient();
  const [busca, setBusca] = useState("");
  const [usuarioObras, setUsuarioObras] = useState<{
    id: string;
    nome: string;
    selecionadas: Set<string>;
  } | null>(null);
  const [buscaObra, setBuscaObra] = useState("");

  const perfisQuery = useQuery({
    queryKey: ["admin-perfis"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, nome, perfil, ativo, re_apdata, apdata_sync_em")
        .order("nome");
      if (error) throw error;
      return data;
    },
  });

  const obrasQuery = useQuery({
    queryKey: ["admin-obras"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("obras")
        .select("id, nome, ativo")
        .order("nome");
      if (error) throw error;
      return data;
    },
  });

  const vinculosQuery = useQuery({
    queryKey: ["admin-usuarios-obras"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("usuarios_obras")
        .select("id, usuario_id, obra_id, origem_acesso, sincronizado_em");
      if (error) throw error;
      return data;
    },
  });

  const { data: perfis } = perfisQuery;
  const { data: obras } = obrasQuery;
  const { data: vinculos } = vinculosQuery;
  const acessosProntos = perfisQuery.isSuccess && obrasQuery.isSuccess && vinculosQuery.isSuccess;
  const acessosQuery = [perfisQuery, obrasQuery, vinculosQuery].find((query) => query.isError)
    ?? [perfisQuery, obrasQuery, vinculosQuery].find((query) => query.isPending)
    ?? perfisQuery;

  const atualizarPerfil = useUiMutation({
    mutationFn: async ({
      id,
      alteracoes,
    }: {
      id: string;
      alteracoes: { perfil?: "QSMS_ADMIN" | "TST" | "ALMOXARIFE" | "GESTOR_OBRA"; ativo?: boolean };
    }) => {
      if (id === usuarioAtualId) throw new Error("Seu próprio perfil não pode ser alterado aqui.");
      const { error } = await supabase.from("profiles").update(alteracoes).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-perfis"] }),
    onError: () => toast.error("Não foi possível confirmar o resultado. Consulte o estado atual no sistema antes de tentar novamente."),
  });

  const atualizarReApdata = useUiMutation({
    mutationFn: async ({ id, reApdata }: { id: string; reApdata: string }) => {
      const { error } = await supabase
        .from("profiles")
        .update({ re_apdata: reApdata.trim() || null })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("R.E. Apdata atualizado.");
      queryClient.invalidateQueries({ queryKey: ["admin-perfis"] });
    },
    onError: () => toast.error("Não foi possível confirmar o resultado. Consulte o estado atual no sistema antes de tentar novamente."),
  });

  const salvarObras = useUiMutation({
    mutationFn: async ({ usuarioId, selecionadas }: { usuarioId: string; selecionadas: Set<string> }) => {
      const atuais = new Set(
        (vinculos ?? [])
          .filter((v) => v.usuario_id === usuarioId && v.origem_acesso === "MANUAL")
          .map((v) => v.obra_id),
      );
      const adicionar = [...selecionadas].filter((obraId) => !atuais.has(obraId));
      const remover = [...atuais].filter((obraId) => !selecionadas.has(obraId));

      if (adicionar.length > 0) {
        const { error } = await supabase.from("usuarios_obras").insert(
          adicionar.map((obraId) => ({
            usuario_id: usuarioId,
            obra_id: obraId,
            origem_acesso: "MANUAL",
          })),
        );
        if (error && error.code !== "23505") throw error;
      }

      if (remover.length > 0) {
        const { error } = await supabase
          .from("usuarios_obras")
          .delete()
          .eq("usuario_id", usuarioId)
          .eq("origem_acesso", "MANUAL")
          .in("obra_id", remover);
        if (error) throw error;
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin-usuarios-obras"] });
      setUsuarioObras(null);
      setBuscaObra("");
      toast.success("Obras permitidas atualizadas.");
    },
    onError: () => toast.error("Não foi possível confirmar o resultado. Consulte o estado atual no sistema antes de tentar novamente."),
  });

  const perfisFiltrados = useMemo(() => {
    const termo = normalizarChave(busca);
    if (!termo) return perfis ?? [];
    return (perfis ?? []).filter((perfil) => {
      const nome = normalizarChave(perfil.nome ?? "");
      const tipo = normalizarChave(
        perfil.perfil === "QSMS_ADMIN" ? "SMS" : perfil.perfil === "TST" ? "TST" : perfil.perfil === "GESTOR_OBRA" ? "Gestor Obra" : "Almoxarife",
      );
      return nome.includes(termo) || tipo.includes(termo);
    });
  }, [busca, perfis]);

  const obrasAtivas = useMemo(() => (obras ?? []).filter((obra) => obra.ativo), [obras]);
  const obrasFiltradasModal = useMemo(() => {
    const termo = normalizarChave(buscaObra);
    if (!termo) return obrasAtivas;
    return obrasAtivas.filter((obra) => normalizarChave(obra.nome).includes(termo));
  }, [buscaObra, obrasAtivas]);

  function abrirGerenciarObras(perfil: { id: string; nome: string | null }) {
    const selecionadas = new Set(
      (vinculos ?? [])
        .filter((v) => v.usuario_id === perfil.id && v.origem_acesso === "MANUAL")
        .map((v) => v.obra_id),
    );
    setBuscaObra("");
    setUsuarioObras({
      id: perfil.id,
      nome: perfil.nome || "Usuário sem nome",
      selecionadas,
    });
  }

  function alternarObraModal(obraId: string, marcado: boolean) {
    setUsuarioObras((atual) => {
      if (!atual) return atual;
      const selecionadas = new Set(atual.selecionadas);
      if (marcado) selecionadas.add(obraId);
      else selecionadas.delete(obraId);
      return { ...atual, selecionadas };
    });
  }

  const pending = atualizarPerfil.isPending || atualizarReApdata.isPending || salvarObras.isPending;
  useEffect(() => { onPending(pending); }, [pending, onPending]);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-dashed bg-card/60 p-4 text-sm text-muted-foreground">
        Novos usuários entram como Almoxarife. O SMS define o perfil, informa o R.E. do Apdata e pode adicionar acessos manuais. Os vínculos de origem Apdata são sincronizados automaticamente pela TI e não são removidos por ajustes manuais.
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:max-w-sm">
          <Label htmlFor="buscar-usuario" className="sr-only">
            Buscar usuário
          </Label>
          <Input
            id="buscar-usuario"
            placeholder="Buscar usuário..."
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          {acessosProntos ? `${perfisFiltrados.length} usuário(s)` : "—"}
        </p>
      </div>

      {!acessosProntos && <QueryState query={acessosQuery} />}

      {acessosProntos && (
        <div className="overflow-hidden rounded-xl border bg-card shadow-panel">
          <div className="hidden grid-cols-[minmax(0,1fr)_170px_150px_160px_105px_120px] gap-4 border-b bg-muted/50 px-4 py-3 text-xs font-medium uppercase tracking-wide text-muted-foreground md:grid">
            <span>Usuário</span>
            <span>Perfil</span>
            <span>R.E. Apdata</span>
            <span>Obras</span>
            <span>Status</span>
            <span className="text-right">Ação</span>
          </div>

          <QueryState query={perfisQuery} empty={perfisFiltrados.length === 0} filtered={Boolean(busca.trim())} />

          {perfisFiltrados.map((perfil) => {
            const proprio = perfil.id === usuarioAtualId;
            const vinculosUsuario = (vinculos ?? []).filter((v) => v.usuario_id === perfil.id);
            const automaticas = vinculosUsuario.filter((v) => v.origem_acesso === "APDATA").length;
            const manuais = vinculosUsuario.filter((v) => v.origem_acesso === "MANUAL").length;
            const quantidadeObras = new Set(vinculosUsuario.map((v) => v.obra_id)).size;
            const descricaoObras =
              perfil.perfil === "QSMS_ADMIN"
                ? "Todas"
                : quantidadeObras === 0
                  ? "Nenhuma"
                  : `${quantidadeObras} ${quantidadeObras === 1 ? "obra" : "obras"}`;

            return (
              <div
                key={perfil.id}
                className="grid gap-4 border-b px-4 py-4 last:border-b-0 md:grid-cols-[minmax(0,1fr)_170px_150px_160px_105px_120px] md:items-center"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground">
                    {perfil.nome || "Usuário sem nome"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {proprio ? "Seu acesso" : "Usuário"}
                  </p>
                </div>

                <div>
                  <span className="mb-1 block text-xs text-muted-foreground md:hidden">Perfil</span>
                  <Select
                    value={perfil.perfil}
                    disabled={proprio || atualizarPerfil.isPending || atualizarReApdata.isPending || salvarObras.isPending}
                    onValueChange={(valor) =>
                      atualizarPerfil.mutate({
                        id: perfil.id,
                        alteracoes: { perfil: valor as "QSMS_ADMIN" | "TST" | "ALMOXARIFE" | "GESTOR_OBRA" },
                      })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="QSMS_ADMIN">SMS</SelectItem>
                      <SelectItem value="TST">TST</SelectItem>
                      <SelectItem value="ALMOXARIFE">Almoxarife</SelectItem>
                      <SelectItem value="GESTOR_OBRA">Gestor - Obra</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <span className="mb-1 block text-xs text-muted-foreground md:hidden">R.E. Apdata</span>
                  <Input
                    className="h-9"
                    defaultValue={perfil.re_apdata ?? ""}
                    placeholder="Não vinculado"
                    disabled={proprio || atualizarPerfil.isPending || atualizarReApdata.isPending || salvarObras.isPending}
                    onBlur={(e) => {
                      const reApdata = e.currentTarget.value.trim();
                      if (reApdata !== (perfil.re_apdata ?? "")) atualizarReApdata.mutate({ id: perfil.id, reApdata });
                    }}
                  />
                  {perfil.apdata_sync_em && <p className="mt-1 text-[11px] text-muted-foreground">Sincronizado</p>}
                </div>

                <div>
                  <span className="mb-1 block text-xs text-muted-foreground md:hidden">Obras</span>
                  <p className="text-sm font-medium text-foreground">{descricaoObras}</p>
                  {perfil.perfil !== "QSMS_ADMIN" && (automaticas > 0 || manuais > 0) && (
                    <p className="mt-1 text-[11px] text-muted-foreground">{automaticas} Apdata · {manuais} manual(is)</p>
                  )}
                </div>

                <div>
                  <span className="mb-1 block text-xs text-muted-foreground md:hidden">Status</span>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={perfil.ativo}
                      disabled={proprio || atualizarPerfil.isPending || atualizarReApdata.isPending || salvarObras.isPending}
                      onCheckedChange={(ativo) =>
                        atualizarPerfil.mutate({ id: perfil.id, alteracoes: { ativo } })
                      }
                      aria-label={`Alterar acesso de ${perfil.nome}`}
                    />
                    <span className="text-sm text-muted-foreground">
                      {perfil.ativo ? "Ativo" : "Inativo"}
                    </span>
                  </div>
                </div>

                <div className="md:text-right">
                  {perfil.perfil !== "QSMS_ADMIN" ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={salvarObras.isPending}
                      onClick={() => abrirGerenciarObras(perfil)}
                    >
                      Gerenciar
                    </Button>
                  ) : (
                    <span className="text-sm text-muted-foreground">—</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <OperationFeedback operation={atualizarPerfil} pending="Atualizando acesso..." />
<OperationFeedback operation={atualizarReApdata} pending="Atualizando R.E...." />
      <Dialog
        open={Boolean(usuarioObras)}
        onOpenChange={(aberto) => {
          if (!aberto && !salvarObras.isDispatching()) {
            setUsuarioObras(null);
            setBuscaObra("");
          }
        }}
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Acessos manuais adicionais</DialogTitle>
            <DialogDescription>
              {usuarioObras?.nome ?? "Usuário"}. Estes vínculos são exceções manuais e coexistem com a obra automática recebida do Apdata.
            </DialogDescription>
          </DialogHeader>

          <fieldset disabled={salvarObras.isPending} className="min-w-0 space-y-3">
            <Label htmlFor="buscar-obra" className="sr-only">
              Buscar obra
            </Label>
            <Input
              id="buscar-obra"
              placeholder="Buscar obra..."
              value={buscaObra}
              onChange={(event) => setBuscaObra(event.target.value)}
            />

            <div className="max-h-72 overflow-auto rounded-lg border">
              {!acessosProntos ? <QueryState query={acessosQuery} /> : obrasFiltradasModal.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                  Nenhuma obra encontrada.
                </div>
              ) : (
                obrasFiltradasModal.map((obra) => {
                  const marcado = usuarioObras?.selecionadas.has(obra.id) ?? false;
                  return (
                    <label
                      key={obra.id}
                      className="flex cursor-pointer items-center gap-3 border-b px-4 py-3 last:border-b-0 hover:bg-muted/50"
                    >
                      <Checkbox
                        checked={marcado}
                        onCheckedChange={(checked) => alternarObraModal(obra.id, checked === true)}
                      />
                      <span className="text-sm text-foreground">{obra.nome}</span>
                    </label>
                  );
                })
              )}
            </div>

            <p className="text-sm text-muted-foreground">
              {usuarioObras?.selecionadas.size ?? 0} acesso(s) manual(is) selecionado(s)
            </p>
          </fieldset>
          <OperationFeedback operation={salvarObras} pending="Salvando vínculos..." />

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={salvarObras.isPending}
              onClick={() => {
                setUsuarioObras(null);
                setBuscaObra("");
              }}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              disabled={!acessosProntos || !usuarioObras || salvarObras.isPending}
              onClick={() => {
                if (!usuarioObras) return;
                salvarObras.mutate({
                  usuarioId: usuarioObras.id,
                  selecionadas: usuarioObras.selecionadas,
                });
              }}
            >
              {salvarObras.isPending ? "Salvando..." : "Salvar alterações"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

