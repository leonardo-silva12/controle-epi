import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { carregarSessaoOffline, salvarSessaoOffline } from "@/lib/offline-session";

export type Perfil = "QSMS_ADMIN" | "TST" | "ALMOXARIFE" | "GESTOR_OBRA";

export type Sessao = {
  userId: string;
  email: string | null;
  nome: string;
  perfil: Perfil;
  ativo: boolean;
};

async function carregarSessaoOnline(): Promise<Sessao | null> {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  const user = data.user;
  if (!user) return null;

  const { data: perfilRow, error: perfilError } = await supabase
    .from("profiles")
    .select("nome, perfil, ativo")
    .eq("id", user.id)
    .maybeSingle();
  if (perfilError) throw perfilError;

  const sessao: Sessao = {
    userId: user.id,
    email: user.email ?? null,
    nome: perfilRow?.nome || user.email || "Usuário",
    perfil: (perfilRow?.perfil as Perfil) ?? "ALMOXARIFE",
    ativo: perfilRow?.ativo ?? true,
  };

  salvarSessaoOffline(sessao);
  return sessao;
}

export const sessaoQueryOptions = {
  queryKey: ["sessao"],
  queryFn: async (): Promise<Sessao | null> => {
    const estaOffline = typeof navigator !== "undefined" && !navigator.onLine;
    if (estaOffline) return carregarSessaoOffline();

    try {
      return await carregarSessaoOnline();
    } catch (erro) {
      const fallback = carregarSessaoOffline();
      if (fallback) return fallback;
      throw erro;
    }
  },
  staleTime: 30_000,
};

export function useSessao() {
  return useQuery(sessaoQueryOptions);
}
