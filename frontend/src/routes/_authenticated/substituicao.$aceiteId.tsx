import { createFileRoute, Link, Navigate, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Plus, RefreshCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSessao } from "@/hooks/use-sessao";
import { supabase } from "@/integrations/supabase/client";
import { rotuloMotivoInvalidacao } from "@/lib/invalidacao-aceite";

export const Route = createFileRoute("/_authenticated/substituicao/$aceiteId")({
  head: () => ({ meta: [{ title: "Substituir aceite · Central de EPIs MCM" },
      { name: "description", content: "Substituição auditável de um aceite de EPI invalidado." },
      { property: "og:title", content: "Substituir aceite · Central de EPIs MCM" },
      { property: "og:description", content: "Substituição auditável de um aceite de EPI invalidado." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" }] }),
  component: SubstituirAceite,
});

type ItemFormulario = {
  id: string;
  codigo: string;
  descricao: string;
  ca: string | null;
  quantidade: string;
  unidade: string;
};

type SnapshotAceite = {
  data_retirada?: string;
  obra?: { id?: string; nome?: string };
  colaborador?: { id?: string; nome?: string; re?: string };
  itens?: Array<{
    id?: string;
    codigo_item?: string | null;
    descricao_item?: string;
    ca?: string | null;
    quantidade?: number | string;
    unidade?: string | null;
  }>;
};

function novoItem(): ItemFormulario {
  return { id: crypto.randomUUID(), codigo: "", descricao: "", ca: null, quantidade: "1", unidade: "UN" };
}

function paraDatetimeLocal(valor?: string) {
  if (!valor) return "";
  const data = new Date(valor);
  const deslocamento = data.getTimezoneOffset() * 60_000;
  return new Date(data.getTime() - deslocamento).toISOString().slice(0, 16);
}

function SubstituirAceite() {
  const { aceiteId } = Route.useParams();
  const { data: sessao, isLoading: carregandoSessao } = useSessao();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const inicializado = useRef(false);

  const [obraId, setObraId] = useState("");
  const [colaboradorId, setColaboradorId] = useState("");
  const [dataRetirada, setDataRetirada] = useState("");
  const [itens, setItens] = useState<ItemFormulario[]>([novoItem()]);

  const { data: aceite, isLoading } = useQuery({
    queryKey: ["substituicao-aceite-original", aceiteId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("aceites_epi")
        .select(
          "id, protocolo, snapshot, retirada_id, aceite_invalidacoes(id, motivo_codigo, observacao, invalidado_em), retiradas:retiradas!aceites_epi_retirada_id_fkey(id, obra_id, colaborador_id, data_retirada, origem, sigob_id)",
        )
        .eq("id", aceiteId)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: sessao?.perfil === "QSMS_ADMIN",
  });

  const { data: substituta } = useQuery({
    queryKey: ["substituicao-existente", aceiteId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("retiradas")
        .select("id, status, data_retirada, aceites_epi:aceites_epi!aceites_epi_retirada_id_fkey(id, protocolo)")
        .eq("substitui_aceite_id", aceiteId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: sessao?.perfil === "QSMS_ADMIN",
  });

  const { data: obras } = useQuery({
    queryKey: ["substituicao-obras"],
    queryFn: async () => {
      const { data, error } = await supabase.from("obras").select("id, nome").eq("ativo", true).order("nome");
      if (error) throw error;
      return data;
    },
    enabled: sessao?.perfil === "QSMS_ADMIN",
  });

  const { data: colaboradores } = useQuery({
    queryKey: ["substituicao-colaboradores", obraId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("colaboradores")
        .select("id, re, nome, funcao")
        .eq("obra_id", obraId)
        .eq("ativo", true)
        .order("nome");
      if (error) throw error;
      return data;
    },
    enabled: Boolean(obraId) && sessao?.perfil === "QSMS_ADMIN",
  });

  useEffect(() => {
    if (!aceite || inicializado.current) return;
    const snapshot = aceite.snapshot as SnapshotAceite;
    const obraOriginal = snapshot.obra?.id ?? aceite.retiradas?.obra_id ?? "";
    const colaboradorOriginal = snapshot.colaborador?.id ?? aceite.retiradas?.colaborador_id ?? "";
    setObraId(obraOriginal);
    setColaboradorId(colaboradorOriginal);
    setDataRetirada(paraDatetimeLocal(snapshot.data_retirada ?? aceite.retiradas?.data_retirada));
    const itensOriginais = snapshot.itens ?? [];
    setItens(
      itensOriginais.length
        ? itensOriginais.map((item) => ({
            id: crypto.randomUUID(),
            codigo: item.codigo_item ?? "",
            descricao: item.descricao_item ?? "",
            ca: item.ca ?? null,
            quantidade: String(item.quantidade ?? 1),
            unidade: item.unidade ?? "UN",
          }))
        : [novoItem()],
    );
    inicializado.current = true;
  }, [aceite]);

  const invalidacao = useMemo(() => {
    const valor = aceite?.aceite_invalidacoes;
    return Array.isArray(valor) ? valor[0] ?? null : valor ?? null;
  }, [aceite]);

  const itensValidos = useMemo(
    () => itens.filter((item) => item.descricao.trim() && Number(item.quantidade) > 0),
    [itens],
  );

  const criar = useMutation({
    mutationFn: async () => {
      if (!invalidacao) throw new Error("O aceite precisa estar invalidado antes da substituição.");
      if (!obraId) throw new Error("Selecione a obra.");
      if (!colaboradorId) throw new Error("Selecione o colaborador.");
      if (!dataRetirada) throw new Error("Informe a data e hora da retirada.");
      if (itensValidos.length === 0) throw new Error("Informe ao menos um EPI válido.");

      const { data, error } = await supabase.rpc("criar_retirada_substituta", {
        _aceite_original_id: aceiteId,
        _obra_id: obraId,
        _colaborador_id: colaboradorId,
        _data_retirada: new Date(dataRetirada).toISOString(),
        _itens: itensValidos.map((item) => ({
          codigo_item: item.codigo.trim() || null,
          descricao_item: item.descricao.trim(),
          ca: item.ca,
          quantidade: Number(item.quantidade),
          unidade: item.unidade.trim() || null,
        })),
      });
      if (error) throw error;
      const retiradaId = data?.[0]?.retirada_id;
      if (!retiradaId) throw new Error("A retirada substituta não foi retornada pelo servidor.");
      return retiradaId;
    },
    onSuccess: async (retiradaId) => {
      toast.success("Retirada substituta criada. Agora ela pode receber um novo aceite.");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["retiradas"] }),
        queryClient.invalidateQueries({ queryKey: ["auditoria-dossie", aceiteId] }),
        queryClient.invalidateQueries({ queryKey: ["substituicao-existente", aceiteId] }),
      ]);
      navigate({ to: "/retiradas/$retiradaId", params: { retiradaId } });
    },
    onError: (erro) => toast.error(erro instanceof Error ? erro.message : "Não foi possível criar a substituição."),
  });

  if (carregandoSessao) return null;
  if (!sessao || sessao.perfil !== "QSMS_ADMIN") return <Navigate to="/retiradas" replace />;
  if (isLoading) return <p className="text-sm text-muted-foreground">Carregando aceite original...</p>;
  if (!aceite) return <p className="text-sm text-muted-foreground">Aceite não encontrado.</p>;

  if (!invalidacao) {
    return (
      <div className="space-y-4">
        <Button asChild variant="ghost" size="sm" className="-ml-3">
          <Link to="/auditoria/$aceiteId" params={{ aceiteId }}><ArrowLeft className="mr-1 size-4" />Voltar ao dossiê</Link>
        </Button>
        <div className="rounded-xl border bg-card p-5 shadow-panel">
          <h1 className="text-xl font-semibold">Substituição indisponível</h1>
          <p className="mt-2 text-sm text-muted-foreground">Primeiro invalide o aceite no dossiê. O original será preservado e só então uma retirada substituta poderá ser criada.</p>
        </div>
      </div>
    );
  }

  if (substituta) {
    const novoAceite = Array.isArray(substituta.aceites_epi) ? substituta.aceites_epi[0] ?? null : substituta.aceites_epi ?? null;
    return (
      <div className="space-y-4">
        <Button asChild variant="ghost" size="sm" className="-ml-3">
          <Link to="/auditoria/$aceiteId" params={{ aceiteId }}><ArrowLeft className="mr-1 size-4" />Voltar ao dossiê</Link>
        </Button>
        <div className="rounded-xl border bg-card p-5 shadow-panel">
          <h1 className="text-xl font-semibold">Substituição já criada</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Este aceite já possui uma retirada substituta. O sistema não permite criar uma segunda retirada para o mesmo aceite invalidado.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild>
              <Link to="/retiradas/$retiradaId" params={{ retiradaId: substituta.id }}>Abrir retirada substituta</Link>
            </Button>
            {novoAceite && (
              <Button asChild variant="outline">
                <Link to="/auditoria/$aceiteId" params={{ aceiteId: novoAceite.id }}>Abrir novo dossiê</Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  function atualizarItem(id: string, campo: keyof Omit<ItemFormulario, "id">, valor: string) {
    setItens((atuais) => atuais.map((item) => {
      if (item.id !== id) return item;
      if (campo === "codigo" && item.codigo !== valor) {
        return { ...item, codigo: valor, ca: null };
      }
      return { ...item, [campo]: valor };
    }));
  }

  return (
    <div className="space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="-ml-3 mb-2">
          <Link to="/auditoria/$aceiteId" params={{ aceiteId }}><ArrowLeft className="mr-1 size-4" />Voltar ao dossiê</Link>
        </Button>
        <h1 className="text-2xl font-semibold text-foreground">Criar retirada substituta</h1>
        <p className="text-sm text-muted-foreground">Corrija os dados necessários. O aceite invalidado continuará preservado no histórico.</p>
      </div>

      <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-sm">
        <p className="font-medium text-destructive">Aceite original: {aceite.protocolo}</p>
        <p className="mt-1 text-foreground">Motivo: {rotuloMotivoInvalidacao(invalidacao.motivo_codigo)}</p>
        <p className="mt-1 text-muted-foreground">{invalidacao.observacao}</p>
      </div>

      <section className="space-y-5 rounded-xl border bg-card p-5 shadow-panel">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Obra</Label>
            <Select value={obraId} onValueChange={(valor) => { setObraId(valor); setColaboradorId(""); }}>
              <SelectTrigger><SelectValue placeholder="Selecione a obra" /></SelectTrigger>
              <SelectContent>{(obras ?? []).map((obra) => <SelectItem key={obra.id} value={obra.id}>{obra.nome}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Colaborador correto</Label>
            <Select value={colaboradorId} onValueChange={setColaboradorId} disabled={!obraId}>
              <SelectTrigger><SelectValue placeholder={obraId ? "Selecione o colaborador" : "Selecione a obra primeiro"} /></SelectTrigger>
              <SelectContent>
                {(colaboradores ?? []).map((colaborador) => (
                  <SelectItem key={colaborador.id} value={colaborador.id}>{colaborador.nome} · R.E. {colaborador.re}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="data-retirada-substituta">Data e hora da retirada</Label>
            <Input id="data-retirada-substituta" type="datetime-local" value={dataRetirada} onChange={(event) => setDataRetirada(event.target.value)} />
          </div>
        </div>

        <div className="space-y-3 border-t pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-foreground">EPIs da retirada substituta</h2>
              <p className="text-xs text-muted-foreground">Os itens foram copiados do aceite original. Altere somente o que estiver incorreto.</p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => setItens((atuais) => [...atuais, novoItem()])}>
              <Plus className="mr-1.5 size-4" />Adicionar item
            </Button>
          </div>

          {itens.map((item, indice) => (
            <div key={item.id} className="grid gap-3 rounded-lg border bg-muted/20 p-3 md:grid-cols-[140px_1fr_120px_120px_90px_auto] md:items-end">
              <div className="space-y-1.5"><Label>Código</Label><Input value={item.codigo} onChange={(e) => atualizarItem(item.id, "codigo", e.target.value)} /></div>
              <div className="space-y-1.5"><Label>Descrição</Label><Input value={item.descricao} onChange={(e) => atualizarItem(item.id, "descricao", e.target.value)} /></div>
              <div className="space-y-1.5"><Label>CA</Label><Input value={item.ca ?? ""} placeholder="Obtido do SIGOB ao salvar" readOnly className="bg-muted" /></div>
              <div className="space-y-1.5"><Label>Quantidade</Label><Input type="number" min="0.001" step="0.001" value={item.quantidade} onChange={(e) => atualizarItem(item.id, "quantidade", e.target.value)} /></div>
              <div className="space-y-1.5"><Label>Unidade</Label><Input value={item.unidade} onChange={(e) => atualizarItem(item.id, "unidade", e.target.value)} /></div>
              <Button type="button" variant="ghost" size="icon" aria-label={`Remover item ${indice + 1}`} disabled={itens.length === 1} onClick={() => setItens((atuais) => atuais.filter((atual) => atual.id !== item.id))}>
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
          <p className="text-xs text-muted-foreground">O CA original é preservado. Se o código do EPI for alterado ou um novo item for incluído, o CA será obtido do catálogo sincronizado do SIGOB ao salvar.</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-5">
          <p className="max-w-2xl text-xs text-muted-foreground">Após criar, a retirada aparecerá para o almoxarife da obra como “Aguardando aceite”. O colaborador deverá realizar uma nova validação biométrica e confirmar o recebimento.</p>
          <Button onClick={() => criar.mutate()} disabled={criar.isPending}>
            <RefreshCcw className="mr-2 size-4" />{criar.isPending ? "Criando..." : "Criar retirada substituta"}
          </Button>
        </div>
      </section>
    </div>
  );
}
