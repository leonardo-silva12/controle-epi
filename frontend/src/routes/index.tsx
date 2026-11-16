import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { MarcaMcm } from "@/components/marca-mcm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Central de EPIs MCM" },
      {
        name: "description",
        content:
          "Acesso à Central de EPIs da MCM Engenharia e Montagens: gestão digital de solicitações, entregas e rastreabilidade de EPI.",
      },
      { property: "og:title", content: "Central de EPIs MCM" },
      {
        property: "og:description",
        content: "Gestão digital de solicitações, entregas, rastreabilidade e custos de EPI da MCM Engenharia e Montagens.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Entrar,
});

function mensagemErro(erro: unknown): string {
  const mensagem = erro instanceof Error ? erro.message :
    typeof erro === "object" && erro !== null && "message" in erro ? String(erro.message) : "";
  if (/invalid login credentials/i.test(mensagem)) return "E-mail ou senha incorretos.";
  if (/email not confirmed/i.test(mensagem)) return "Confirme seu e-mail antes de entrar.";
  if (/fetch|network/i.test(mensagem)) return "Não foi possível conectar. Verifique sua conexão e tente novamente.";
  return mensagem || "Não foi possível continuar. Tente novamente.";
}

async function comPrazo<T>(operacao: PromiseLike<T>, etapa: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      operacao,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`Tempo esgotado ao ${etapa}. Atualize a página e tente novamente.`)), 20000);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

function Entrar() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [modo, setModo] = useState<"entrar" | "criar">("entrar");
  const [nome, setNome] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erroVisivel, setErroVisivel] = useState("");

  async function abrirCentral() {
    // O bootstrap não deve impedir o acesso de usuários já cadastrados.
    try {
      // assumir_admin_inicial existe no banco mas não consta nos tipos gerados.
      const { error } = await (supabase.rpc as unknown as (fn: string) => { abortSignal: (signal: AbortSignal) => Promise<{ error: { message?: string } | null }> })("assumir_admin_inicial")
        .abortSignal(AbortSignal.timeout(5000));
      if (error) toast.warning("Não foi possível verificar o administrador inicial. Se seu perfil estiver incorreto, contate o SMS.");
    } catch {
      toast.warning("A verificação do administrador inicial não respondeu. Continuando o acesso.");
    }
    await comPrazo(navigate({ to: "/dashboard", replace: true }), "abrir a Central");
  }

  useEffect(() => {
    let ativo = true;
    comPrazo(supabase.auth.getSession(), "verificar a sessão").then(async ({ data, error }) => {
      if (error) throw error;
      if (ativo && data.session) await comPrazo(navigate({ to: "/dashboard", replace: true }), "abrir a Central");
    }).catch((erro: unknown) => {
      if (ativo) setErroVisivel(mensagemErro(erro));
    });
    return () => {
      ativo = false;
    };
  }, [navigate]);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (carregando) return;
    setErroVisivel("");
    setCarregando(true);
    try {
      if (modo === "entrar") {
        const { data, error } = await comPrazo(supabase.auth.signInWithPassword({ email: email.trim(), password: senha }), "validar o login");
        if (error) throw error;
        if (!data.session) throw new Error("Não foi possível iniciar a sessão. Tente novamente.");
        await abrirCentral();
        return;
      }

      const { data, error } = await comPrazo(supabase.auth.signUp({
        email: email.trim(),
        password: senha,
        options: {
          emailRedirectTo: window.location.origin,
          data: { nome: nome || email },
        },
      }), "criar o acesso");
      if (error) throw error;

      if (data.user && data.session) {
        await abrirCentral();
      } else {
        toast.success("Confirme seu e-mail para ativar o acesso.");
        setModo("entrar");
      }
    } catch (erro) {
      setErroVisivel(mensagemErro(erro));
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="flex min-h-dvh flex-col bg-muted/40">
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm rounded-xl border bg-card p-8 shadow-panel">
          <MarcaMcm />
          <h1 className="mt-6 text-xl font-semibold text-foreground">
            {modo === "entrar" ? "Acessar a Central" : "Criar acesso"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">Gestão de EPIs · MCM Engenharia</p>

          <form onSubmit={enviar} className="mt-6 space-y-4">
            {modo === "criar" && (
              <div className="space-y-1.5">
                <Label htmlFor="nome">Nome</Label>
                <Input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} required />
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="senha">Senha</Label>
              <Input
                id="senha"
                type="password"
                autoComplete={modo === "entrar" ? "current-password" : "new-password"}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                minLength={modo === "criar" ? 6 : undefined}
                required
              />
            </div>
            {erroVisivel && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{erroVisivel}</p>}
            <Button type="submit" className="min-h-11 w-full" disabled={carregando}>
              {carregando ? "Aguarde..." : modo === "entrar" ? "Entrar" : "Criar acesso"}
            </Button>
          </form>

          <Button
            type="button"
            variant="ghost"
            className="mt-4 min-h-11 w-full text-xs text-muted-foreground underline-offset-4 hover:underline"
            disabled={carregando}
            onClick={() => { setErroVisivel(""); setModo(modo === "entrar" ? "criar" : "entrar"); }}
          >
            {modo === "entrar" ? "Não tenho acesso ainda" : "Já tenho acesso"}
          </Button>
        </div>
      </div>
    </main>
  );
}
