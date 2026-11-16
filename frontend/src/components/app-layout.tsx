import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ClipboardList, FileCheck2, FileText, LogOut, ScanFace, Settings } from "lucide-react";
import { toast } from "sonner";
import type { ReactNode } from "react";

import { MarcaMcm } from "@/components/marca-mcm";
import { OfflineStatus } from "@/components/offline-status";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useSessao } from "@/hooks/use-sessao";
import { limparDadosOfflineUsuario, listarFilaOffline } from "@/lib/offline-aceites";
import { limparSessaoOffline } from "@/lib/offline-session";

const linkBase =
  "inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const linkAtivo = "bg-accent text-foreground";

export function AppLayout({ children }: { children: ReactNode }) {
  const { data: sessao } = useSessao();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const ehAdmin = sessao?.perfil === "QSMS_ADMIN";
  const ehTst = sessao?.perfil === "TST";
  const ehAlmoxarife = sessao?.perfil === "ALMOXARIFE";
  const ehGestor = sessao?.perfil === "GESTOR_OBRA";

  async function sair() {
    if (sessao?.perfil === "ALMOXARIFE") {
      const fila = await listarFilaOffline(sessao.userId);
      if (fila.length > 0) {
        const confirmar = window.confirm(
          `Existem ${fila.length} aceite(s) offline ainda não sincronizado(s). Eles permanecerão neste dispositivo e somente esta mesma conta poderá sincronizá-los. Deseja sair mesmo assim?`,
        );
        if (!confirmar) return;
        toast.info("As pendências offline foram mantidas neste dispositivo.");
      } else {
        try {
          await limparDadosOfflineUsuario(sessao.userId);
        } catch {
          // Sem fila pendente, uma eventual falha de limpeza local não bloqueia o logout.
        }
      }
      limparSessaoOffline();
    }

    if (sessao?.perfil === "TST") limparSessaoOffline();

    await queryClient.cancelQueries();
    queryClient.clear();
    try {
      await supabase.auth.signOut();
    } catch {
      // O logout local continua mesmo se a conexão cair neste instante.
    }
    navigate({ to: "/", replace: true });
  }

  return (
    <div className="min-h-dvh bg-muted/40">
      <a href="#conteudo-principal" className="sr-only fixed left-4 top-2 z-50 rounded-md bg-background px-4 py-3 text-foreground focus:not-sr-only focus-visible:outline-2 focus-visible:outline-ring">Ir para o conteúdo principal</a>
      <header className="app-shell-header sticky top-0 z-20 border-b bg-background">
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-4 py-2 xl:grid-cols-[auto_minmax(0,1fr)_auto]">
          <MarcaMcm />
          <nav aria-label="Navegação principal" className="col-span-2 row-start-2 flex min-w-0 items-center gap-1 overflow-x-auto px-1 py-1 xl:col-span-1 xl:col-start-2 xl:row-start-1">
            {ehAdmin && (
              <>
                <Link to="/dashboard" className={linkBase} activeProps={{ className: `${linkBase} ${linkAtivo}` }}>
                  Dashboard
                </Link>
                <Link to="/solicitacoes" className={linkBase} activeProps={{ className: `${linkBase} ${linkAtivo}` }}>
                  <span className="inline-flex items-center gap-1.5"><ClipboardList className="size-3.5" />Solicitações</span>
                </Link>
                <Link to="/auditoria" className={linkBase} activeProps={{ className: `${linkBase} ${linkAtivo}` }}>
                  <span className="inline-flex items-center gap-1.5"><FileCheck2 className="size-3.5" />Auditoria</span>
                </Link>
                <Link to="/documentos" className={linkBase} activeProps={{ className: `${linkBase} ${linkAtivo}` }}>
                  <span className="inline-flex items-center gap-1.5"><FileText className="size-3.5" />Documentos</span>
                </Link>
                <Link to="/biometria" className={linkBase} activeProps={{ className: `${linkBase} ${linkAtivo}` }}>
                  <span className="inline-flex items-center gap-1.5"><ScanFace className="size-3.5" />Biometria</span>
                </Link>
              </>
            )}
            {ehTst && (
              <Link to="/solicitacoes" className={linkBase} activeProps={{ className: `${linkBase} ${linkAtivo}` }}>
                <span className="inline-flex items-center gap-1.5"><ClipboardList className="size-3.5" />Solicitações</span>
              </Link>
            )}
            {ehGestor && (
              <Link to="/dashboard" className={linkBase} activeProps={{ className: `${linkBase} ${linkAtivo}` }}>
                Dashboard
              </Link>
            )}
            {ehAlmoxarife && (
              <>
                <Link to="/solicitacoes" className={linkBase} activeProps={{ className: `${linkBase} ${linkAtivo}` }}>
                  <span className="inline-flex items-center gap-1.5"><ClipboardList className="size-3.5" />Solicitações</span>
                </Link>
                <Link to="/retiradas" className={linkBase} activeProps={{ className: `${linkBase} ${linkAtivo}` }}>
                  Retiradas
                </Link>
              </>
            )}
          </nav>
          <div className="col-start-2 row-start-1 flex min-w-0 shrink-0 items-center gap-1 xl:col-start-3">
            <span className="max-w-20 truncate text-xs text-muted-foreground sm:max-w-40 xl:max-w-28" title={`${sessao?.nome ?? ""} · ${ehAdmin ? "SMS" : ehTst ? "TST" : ehGestor ? "Gestor - Obra" : "Almoxarife"}`}>
              {sessao?.nome} · {ehAdmin ? "SMS" : ehTst ? "TST" : ehGestor ? "Gestor - Obra" : "Almoxarife"}
            </span>
            {ehAdmin && (
              <Button asChild variant="ghost" size="icon" className="min-h-11 min-w-11 shrink-0" aria-label="Administração" title="Administração">
                <Link to="/admin"><Settings className="size-4" /></Link>
              </Button>
            )}
            <Button variant="ghost" size="icon" className="min-h-11 min-w-11 shrink-0" aria-label="Sair" title="Sair" onClick={sair}>
              <LogOut className="size-4" />
            </Button>
          </div>
        </div>
      </header>
      {ehAlmoxarife && sessao && <OfflineStatus userId={sessao.userId} />}
      <main id="conteudo-principal" tabIndex={-1} className="mx-auto min-w-0 max-w-6xl px-4 py-8 focus-visible:outline-2 focus-visible:outline-ring">{children}</main>
    </div>
  );
}
