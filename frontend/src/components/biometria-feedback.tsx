import { AlertCircle, Camera, CheckCircle2, LoaderCircle, ScanFace, ShieldAlert, VideoOff } from "lucide-react";

export type FaseBiometria = "CAPTURANDO" | "CAPTURADA" | "PROCESSANDO" | "APROVADA" | "REJEITADA" | "INCONCLUSIVA" | "FALHA" | "CADASTRADA";

const mensagens = {
  CAPTURANDO: "Capturando imagem... A identidade ainda não foi verificada.",
  CAPTURADA: "Captura efetuada. A identidade ainda não foi verificada.",
  PROCESSANDO: "Verificando a identidade do colaborador...",
  APROVADA: "Identidade verificada. Aguarde a confirmação da retirada.",
  REJEITADA: "Não foi possível confirmar a identidade do colaborador.",
  INCONCLUSIVA: "Verificação inconclusiva. Ajuste o enquadramento e tente novamente.",
  FALHA: "Falha técnica na operação biométrica. A identidade não foi confirmada. Verifique a conexão e tente novamente.",
  CADASTRADA: "Referência temporária cadastrada. A identidade ainda precisa ser verificada para esta retirada.",
};

export function mensagemCamera(erro: unknown) {
  const nome = erro && typeof erro === "object" && "name" in erro ? erro.name : null;
  return nome === "NotAllowedError" || nome === "PermissionDeniedError"
    ? "O acesso à câmera não foi autorizado. Verifique as permissões do dispositivo."
    : "Não foi possível acessar a câmera. Verifique a conexão e as permissões do dispositivo.";
}

// Notification eligibility only; this does not approve or change a receipt.
export function possuiComprovanteRecebimento(resultado: { aceite_id?: unknown; protocolo?: unknown } | null | undefined) {
  return typeof resultado?.aceite_id === "string" && resultado.aceite_id.length > 0 &&
    typeof resultado.protocolo === "string" && resultado.protocolo.length > 0;
}

export function BiometriaFeedback({ fase }: { fase: FaseBiometria | "CONECTANDO" | "SERVICO_PRONTO" | "SERVICO_INDISPONIVEL" | "CAMERA_CONECTANDO" | "CAMERA_PRONTA" | "DEMO" }) {
  let mensagem: string;
  let Icon = ScanFace;
  if (fase === "CONECTANDO") { mensagem = "Consultando o serviço biométrico desta estação..."; Icon = LoaderCircle; }
  else if (fase === "SERVICO_PRONTO") { mensagem = "Serviço disponível nesta estação. Piloto em homologação; não equivale a reconhecimento homologado para produção."; }
  else if (fase === "SERVICO_INDISPONIVEL") { mensagem = "O serviço de biometria está indisponível. Não é possível concluir a retirada digital neste momento."; Icon = AlertCircle; }
  else if (fase === "CAMERA_CONECTANDO") { mensagem = "Solicitando acesso à câmera..."; Icon = Camera; }
  else if (fase === "CAMERA_PRONTA") { mensagem = "Câmera pronta. Posicione o rosto do colaborador dentro da área indicada."; Icon = Camera; }
  else if (fase === "DEMO") { mensagem = "Modo de demonstração — não utilizar para confirmar entregas reais."; Icon = ShieldAlert; }
  else { mensagem = mensagens[fase]; Icon = fase === "APROVADA" ? CheckCircle2 : fase === "FALHA" ? VideoOff : fase === "REJEITADA" || fase === "INCONCLUSIVA" ? AlertCircle : fase === "CAPTURANDO" || fase === "PROCESSANDO" ? LoaderCircle : Camera; }
  const falha = fase === "FALHA" || fase === "REJEITADA" || fase === "SERVICO_INDISPONIVEL";
  return <div role={falha ? "alert" : "status"} aria-atomic="true" className={`flex min-w-0 items-start gap-2 rounded-lg border p-3 text-sm ${falha ? "border-destructive/30 bg-destructive/5 text-destructive" : "bg-muted/30 text-foreground"}`}>
    <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" /><span className="break-words">{mensagem}</span>
  </div>;
}