import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CloudUpload, RefreshCw, WifiOff } from "lucide-react";
import { toast } from "sonner";

import { ConnectivityNotice, PendingQueueNotice } from "@/components/offline-feedback";
import { Button } from "@/components/ui/button";
import {
  listarFilaOffline,
  listarPreparacoesOffline,
  OFFLINE_EVENT,
} from "@/lib/offline-aceites";
import { sincronizarFilaOffline } from "@/lib/sincronizacao-offline";

export function OfflineStatus({ userId }: { userId: string }) {
  const queryClient = useQueryClient();
  const [online, setOnline] = useState(() => (typeof navigator === "undefined" ? true : navigator.onLine));
  const [preparadas, setPreparadas] = useState(0);
  const [fila, setFila] = useState(0);
  const [conflitos, setConflitos] = useState(0);
  const [falhas, setFalhas] = useState(0);
  const [sincronizando, setSincronizando] = useState(false);
  const autoSyncRef = useRef(false);

  async function recarregar() {
    const [preps, pendencias] = await Promise.all([
      listarPreparacoesOffline(userId),
      listarFilaOffline(userId),
    ]);
    setPreparadas(preps.length);
    setFila(pendencias.length);
    setConflitos(pendencias.filter((item) => item.status === "CONFLITO").length);
    setFalhas(pendencias.filter((item) => item.status === "ERRO").length);
  }

  async function sincronizar(automatico = false) {
    if (sincronizando || !navigator.onLine) return;
    setSincronizando(true);
    try {
      const resultado = await sincronizarFilaOffline(userId);
      await recarregar();
      if (resultado.sincronizados > 0) {
        toast.success(`${resultado.sincronizados} registro(s) legado(s) com resposta de sincronização do servidor. Isso não comprova verificação biométrica.`);
      } else if (!automatico && resultado.erros === 0 && resultado.conflitos === 0) {
        toast.info("Não há registros legados pendentes nesta fila local.");
      }
      if (resultado.conflitos > 0) {
        toast.error(`${resultado.conflitos} pendência(s) legada(s) com conflito. Verifique o estado da retirada no sistema.`);
      }
      if (resultado.erros > 0 && !automatico) {
        toast.error("Não foi possível confirmar algumas operações legadas. Verifique seu estado no sistema antes de tentar novamente.");
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["retirada"] }),
        queryClient.invalidateQueries({ queryKey: ["retiradas"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard-retiradas"] }),
      ]);
    } finally {
      setSincronizando(false);
    }
  }

  useEffect(() => {
    void recarregar().then(() => {
      if (navigator.onLine && !autoSyncRef.current) {
        autoSyncRef.current = true;
        void sincronizar(true).finally(() => {
          autoSyncRef.current = false;
        });
      }
    });
    const mudou = () => void recarregar();
    const ficouOnline = () => {
      setOnline(true);
      void recarregar().then(() => {
        if (!autoSyncRef.current) {
          autoSyncRef.current = true;
          void sincronizar(true).finally(() => {
            autoSyncRef.current = false;
          });
        }
      });
    };
    const ficouOffline = () => {
      setOnline(false);
      void recarregar();
    };
    window.addEventListener(OFFLINE_EVENT, mudou);
    window.addEventListener("online", ficouOnline);
    window.addEventListener("offline", ficouOffline);
    return () => {
      window.removeEventListener(OFFLINE_EVENT, mudou);
      window.removeEventListener("online", ficouOnline);
      window.removeEventListener("offline", ficouOffline);
    };
  }, [userId]);

  

  return (
    <div className={`no-print border-b ${online ? "bg-success/10" : "bg-warning/15"}`}>
      <div className="mx-auto flex max-w-6xl flex-wrap items-start gap-2 px-4 py-2 text-sm">
        {online ? <CloudUpload className="size-4 text-success" /> : <WifiOff className="size-4 text-warning-foreground" />}
        <span className="font-medium text-foreground">
          {online ? "Dispositivo conectado à rede" : "Sem conexão"}
        </span>
        <span className="text-muted-foreground">
          {preparadas} preparação(ões) local(is) para consulta · {fila} pendência(s) legada(s)
          {falhas > 0 ? ` · ${falhas} com falha no envio` : ""}
          {conflitos > 0 ? ` · ${conflitos} com conflito` : ""}
        </span>
        <div className="w-full min-w-0"><ConnectivityNotice online={online} /></div>
        {fila > 0 && <PendingQueueNotice status={conflitos > 0 ? "CONFLITO" : falhas > 0 ? "ERRO" : "PENDENTE"} sending={sincronizando} legacy />}
        {online && fila > 0 && (
          <Button className="ml-auto" size="sm" variant="outline" onClick={() => sincronizar(false)} disabled={sincronizando}>
            <RefreshCw className={`mr-1.5 size-3.5 ${sincronizando ? "animate-spin" : ""}`} />
            {sincronizando ? "Sincronizando..." : "Sincronizar fila legada"}
          </Button>
        )}
      </div>
    </div>
  );
}
