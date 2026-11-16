import { HardDriveDownload, Info, Wifi, WifiOff } from "lucide-react";

type EstadoFila = "PENDENTE" | "ERRO" | "CONFLITO";

// Presentation only: never authorizes a receipt or changes queue processing.
export function classificarPendencia(status: EstadoFila | undefined, enviando = false) {
  if (!status) return "DADO_LOCAL";
  if (status === "CONFLITO") return "CONFLITO";
  if (enviando) return "ENVIO_EM_ANDAMENTO";
  return status === "ERRO" ? "FALHA_NO_ENVIO" : "PENDENTE_LOCAL";
}

export function sinalDeRede(online: boolean | undefined) {
  return { rede: online === undefined ? "INCERTA" : online ? "ONLINE" : "OFFLINE", servicoConfirmado: false, autorizaRetirada: false };
}

export function ConnectivityNotice({ online }: { online: boolean }) {
  const sinal = sinalDeRede(online);
  const Icon = sinal.rede === "ONLINE" ? Wifi : WifiOff;
  return <div role="status" aria-atomic="true" className="flex min-w-0 items-start gap-2 border-b pb-3 text-sm">
    <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
    <div className="min-w-0 break-words">
      <p className="font-medium text-foreground">{online ? "Dispositivo conectado à rede." : "Sem conexão. Algumas informações podem estar disponíveis apenas neste dispositivo."}</p>
      <p className="text-xs text-muted-foreground">{online ? "O sinal do navegador não confirma a disponibilidade dos serviços necessários." : "A retirada digital exige conexão e verificação biométrica própria e válida."}</p>
    </div>
  </div>;
}

export function LocalPreparationNotice() {
  return <div role="status" className="flex min-w-0 items-start gap-2 rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm">
    <HardDriveDownload aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
    <div className="min-w-0 break-words">
      <p className="font-medium text-foreground">Informações disponíveis neste dispositivo.</p>
      <p className="mt-1 text-muted-foreground">Preparação carregada anteriormente; os dados podem estar desatualizados. Consulte os dados atuais quando recuperar a conexão.</p>
      <p className="mt-1 text-xs text-muted-foreground">Somente consulta: não comprova reserva de estoque, autorização atual ou retirada concluída. A entrega digital exige conexão e verificação biométrica válida.</p>
    </div>
  </div>;
}

export function PendingQueueNotice({ status, sending = false, legacy = false }: { status: EstadoFila; sending?: boolean; legacy?: boolean }) {
  const fase = classificarPendencia(status, sending);
  const titulo = fase === "CONFLITO" ? "Conflito identificado" : fase === "FALHA_NO_ENVIO" ? "Falha no envio" : fase === "ENVIO_EM_ANDAMENTO" ? "Envio em andamento" : "Pendente local";
  return <div role={fase === "CONFLITO" || fase === "FALHA_NO_ENVIO" ? "alert" : "status"} className="min-w-0 space-y-1 break-words text-sm">
    <p className="flex items-start gap-1.5 font-medium text-foreground"><Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />{legacy ? "Pendência legada · " : ""}{titulo}</p>
    <p className="text-xs text-muted-foreground">{fase === "CONFLITO" ? "O envio foi recusado por conflito. Esta fila não comprova conclusão da retirada." : fase === "FALHA_NO_ENVIO" ? "Não foi possível confirmar o resultado desta operação. Verifique seu estado no sistema antes de tentar novamente." : fase === "ENVIO_EM_ANDAMENTO" ? "Aguarde a resposta do servidor. A conclusão ainda não foi confirmada." : "Solicitação ou registro salvo localmente. O envio ao servidor ainda não foi confirmado."}</p>
    {legacy && <p className="text-xs text-muted-foreground">Assinatura legada não equivale a identidade verificada nem aceite biométrico. O retorno da conexão não altera essa distinção.</p>}
  </div>;
}