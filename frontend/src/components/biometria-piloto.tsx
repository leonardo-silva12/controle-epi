import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Camera, CheckCircle2, ScanFace, ShieldAlert, VideoOff } from "lucide-react";
import { toast } from "sonner";

import { BiometriaFeedback, mensagemCamera, type FaseBiometria } from "@/components/biometria-feedback";
import { QueryState } from "@/components/query-state";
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
import { supabase } from "@/integrations/supabase/client";
import {
  cadastrarReferenciaLocal,
  capturarFrameVideo,
  consultarReferenciaLocal,
  obterStatusBiometriaLocal,
  registrarResultadoLocalNoBackend,
  verificarBiometriaLocal,
} from "@/lib/biometria-local";
import { registrarDemonstracaoBiometrica } from "@/lib/biometria-provider";

type EstadoBiometria = {
  modo: "DESATIVADA" | "PILOTO_DEMO" | "PROVEDOR_REAL";
  provedor: string;
  exigir_para_aceite: boolean;
  participante_piloto: boolean;
  cadastro_id: string | null;
  cadastro_status: string | null;
  ultima_verificacao_id: string | null;
  ultima_resultado: string | null;
  ultima_prova_vida: string | null;
  ultima_match: string | null;
  ultima_capturado_em: string | null;
  ultima_valido_ate: string | null;
};

export function BiometriaPiloto({
  retiradaId,
  colaboradorNome,
  colaboradorRe,
  indisponivelOffline,
}: {
  retiradaId: string;
  colaboradorNome: string;
  colaboradorRe: string;
  indisponivelOffline: boolean;
}) {
  const queryClient = useQueryClient();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [aberto, setAberto] = useState(false);
  const [cameraPronta, setCameraPronta] = useState(false);
  const [erroCamera, setErroCamera] = useState<string | null>(null);
  const [erroServico, setErroServico] = useState<string | null>(null);
  const [referenciaLocal, setReferenciaLocal] = useState<boolean | null>(null);
  const [confirmouCadastro, setConfirmouCadastro] = useState(false);

  const [fase, setFase] = useState<FaseBiometria | null>(null);

  const estadoQuery = useQuery<EstadoBiometria | null>({
    queryKey: ["biometria-estado-retirada", retiradaId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("obter_estado_biometria_retirada", {
        _retirada_id: retiradaId,
      });
      if (error) throw error;
      return (data?.[0] as EstadoBiometria | undefined) ?? null;
    },
  });

  const estado = estadoQuery.status === "success" ? estadoQuery.data : undefined;
  const localIntegrado = estado?.modo === "PROVEDOR_REAL" && estado.provedor === "MCM_LOCAL_PILOTO";

  function pararCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraPronta(false);
  }

  useEffect(() => () => pararCamera(), []);

  async function iniciarCamera() {
    setErroCamera(null);
    setCameraPronta(false);
    pararCamera();

    if (!navigator.mediaDevices?.getUserMedia) {
      setErroCamera("Este navegador não disponibiliza acesso à câmera para esta página.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 720 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraPronta(true);
    } catch (erro) {
      setErroCamera(mensagemCamera(erro));
    }
  }

  useEffect(() => {
    if (!aberto) {
      pararCamera();
      return;
    }

    setFase(null);
    void iniciarCamera();
    if (localIntegrado) {
      setErroServico(null);
      setReferenciaLocal(null);
      void Promise.all([obterStatusBiometriaLocal(), consultarReferenciaLocal(colaboradorRe)])
        .then(([, cadastrado]) => setReferenciaLocal(cadastrado))
        .catch(() => {
          setReferenciaLocal(false);
          setErroServico("O serviço de biometria está indisponível. Não é possível concluir a retirada digital neste momento.");
        });
    }
  }, [aberto, localIntegrado, colaboradorRe]);

  const registrarDemo = useMutation({
    mutationFn: async () => {
      if (!cameraPronta) throw new Error("A câmera precisa estar ativa para registrar a demonstração.");
      const capturadoEm = new Date().toISOString();
      const settings = streamRef.current?.getVideoTracks()[0]?.getSettings();
      return registrarDemonstracaoBiometrica({
        retiradaId,
        capturadoEm,
        metadados: {
          camera_acessada: true,
          imagem_armazenada: false,
          facing_mode: settings?.facingMode ?? null,
          largura: settings?.width ?? null,
          altura: settings?.height ?? null,
          navegador: navigator.userAgent,
          idioma: navigator.language,
        },
      });
    },
    onSuccess: async () => {
      pararCamera();
      setAberto(false);
      toast.info("Demonstração registrada, sem reconhecimento facial. A retirada não foi concluída.");
      await queryClient.invalidateQueries({ queryKey: ["biometria-estado-retirada", retiradaId] });
    },
    onError: () => toast.error("Não foi possível registrar a demonstração. Nenhuma identidade foi confirmada."),
  });

  const cadastrarLocal = useMutation({
    mutationFn: async () => {
      if (!cameraPronta || !videoRef.current) throw new Error("A câmera precisa estar ativa.");
      if (!confirmouCadastro) throw new Error("Confirme a conferência presencial do colaborador e do RE.");
      setFase("CAPTURANDO");
      const imagem = await capturarFrameVideo(videoRef.current);
      setFase("CAPTURADA");
      return cadastrarReferenciaLocal(colaboradorRe, imagem);
    },
    onSuccess: (resultado) => {
      if (!resultado.cadastrado) {
        setFase("INCONCLUSIVA");
        toast.error("Não foi possível cadastrar a referência. Ajuste o enquadramento e tente novamente.");
        return;
      }
      setFase("CADASTRADA");
      setReferenciaLocal(true);
      setConfirmouCadastro(false);
      toast.success("Referência temporária cadastrada nesta estação. Agora faça a verificação.");
    },
    onError: () => { setFase("FALHA"); toast.error("Falha técnica no cadastro temporário. Verifique a conexão e tente novamente."); },
  });

  const verificarLocal = useMutation({
    mutationFn: async () => {
      if (!cameraPronta || !videoRef.current) throw new Error("A câmera precisa estar ativa.");
      setFase("CAPTURANDO");
      const imagem = await capturarFrameVideo(videoRef.current);
      setFase("CAPTURADA");
      setFase("PROCESSANDO");
      const envelope = await verificarBiometriaLocal(colaboradorRe, imagem);
      const registro = await registrarResultadoLocalNoBackend(retiradaId, envelope);
      return { envelope, registro };
    },
    onSuccess: async ({ envelope, registro }) => {
      await queryClient.invalidateQueries({ queryKey: ["biometria-estado-retirada", retiradaId] });
      if (registro.resultado === "APROVADA") {
        pararCamera();
        setAberto(false);
        setFase("APROVADA");
        toast.info("Identidade verificada. Aguarde a confirmação da retirada.");
      } else if (registro.resultado === "ERRO") {
        setFase("FALHA");
        toast.error("Falha técnica na verificação. A identidade não foi confirmada.");
      } else if (envelope.resultado_local === "APRESENTACAO_SUSPEITA") {
        setFase("REJEITADA");
        toast.error("Não foi possível confirmar a identidade do colaborador.");
      } else if (envelope.resultado_local === "NAO_COMPATIVEL") {
        setFase("REJEITADA");
        toast.error("Não foi possível confirmar a identidade do colaborador.");
      } else {
        setFase("INCONCLUSIVA");
        toast.error("Verificação inconclusiva. Ajuste o enquadramento e tente novamente.");
      }
    },
    onError: () => { setFase("FALHA"); toast.error("Falha técnica na verificação biométrica. A identidade não foi confirmada."); },
  });

  if (estadoQuery.status !== "success") return <QueryState query={estadoQuery} />;
  if (!estado || estado.modo === "DESATIVADA") return <p role="status" className="text-sm text-muted-foreground">Biometria indisponível para esta retirada. A confirmação digital exige uma verificação própria e válida.</p>;

  const demoValida =
    estado.modo === "PILOTO_DEMO" &&
    estado.ultima_resultado === "DEMONSTRACAO" &&
    estado.ultima_valido_ate !== null &&
    new Date(estado.ultima_valido_ate).getTime() > Date.now();

  const localValida =
    localIntegrado &&
    estado.ultima_resultado === "APROVADA" &&
    estado.ultima_match === "APROVADO" &&
    estado.ultima_valido_ate !== null &&
    new Date(estado.ultima_valido_ate).getTime() > Date.now();

  if (!estado.participante_piloto) {
    return (
      <div className="rounded-lg border border-dashed p-4 text-sm">
        <div className="flex items-start gap-3">
          <ScanFace className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
          <div>
            <p className="font-medium text-foreground">Biometria facial - piloto</p>
            <p className="mt-1 text-muted-foreground">Este colaborador ainda não foi incluído no piloto biométrico. Não é possível concluir a retirada digital sem uma verificação válida para esta retirada. A contingência física é um procedimento separado.</p>
          </div>
        </div>
      </div>
    );
  }

  if (estado.modo === "PROVEDOR_REAL" && !localIntegrado) {
    return (
      <div className="rounded-lg border border-warning/30 bg-warning/10 p-4 text-sm">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="font-medium text-foreground">Provedor biométrico não implementado nesta versão</p>
            <p className="mt-1 text-muted-foreground">O serviço configurado não está disponível nesta versão. Não é possível concluir a retirada digital por este caminho.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className={`rounded-lg border p-4 text-sm ${localValida || demoValida ? "border-warning/30 bg-warning/10" : "bg-muted/20"}`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex max-w-2xl items-start gap-3">
            {localValida ? <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-warning-foreground" /> : <ScanFace className="mt-0.5 size-5 shrink-0 text-primary" />}
            <div>
              <p className="font-medium text-foreground">{localIntegrado ? "Biometria facial - piloto local integrado" : "Biometria facial - piloto de interface"}</p>
              <p role="status" className="mt-1 text-muted-foreground">
                {localIntegrado
                  ? localValida
                    ? "Identidade verificada. Aguarde a confirmação da retirada."
                    : estado.ultima_resultado === "REPROVADA"
                      ? "Não foi possível confirmar a identidade do colaborador."
                      : estado.ultima_resultado === "ERRO"
                        ? "Falha técnica na última verificação. A identidade não foi confirmada."
                        : estado.ultima_resultado === "APROVADA"
                          ? "A verificação anterior não está válida. Verifique novamente a identidade para esta retirada."
                          : "Posicione o rosto do colaborador dentro da área indicada ao abrir a câmera."
                  : demoValida ? "Demonstração registrada, sem confirmação de identidade ou de retirada." : "Teste de câmera sem reconhecimento facial."}
              </p>
              {localIntegrado ? (
                <p className="mt-2 text-xs font-medium text-warning-foreground">Piloto em homologação. Cada retirada digital exige verificação própria e válida. Serviço conectado não significa reconhecimento homologado. O antifraude experimental não equivale a prova de vida certificada.</p>
              ) : (
                <p className="mt-2 font-medium text-warning-foreground">Modo de demonstração — não utilizar para confirmar entregas reais.</p>
              )}
            </div>
          </div>
          <Button type="button" variant="outline" disabled={indisponivelOffline} onClick={() => setAberto(true)}>
            <Camera className="mr-2 size-4" />
            {localIntegrado ? (localValida ? "Verificar novamente" : "Validar identidade") : demoValida ? "Testar novamente" : "Testar câmera"}
          </Button>
        </div>
        {indisponivelOffline && <p className="mt-3 text-xs text-muted-foreground">O procedimento biométrico digital está indisponível sem conexão. A contingência física usa ficha assinada e posterior registro da evidência em um fluxo separado; não é aceite digital pendente.</p>}
      </div>

      <Dialog open={aberto} onOpenChange={setAberto}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{localIntegrado ? "Validação biométrica local" : "Teste do fluxo biométrico"}</DialogTitle>
            <DialogDescription>
              Colaborador: {colaboradorNome} · R.E. {colaboradorRe}. {localIntegrado ? "A imagem é processada localmente e não é armazenada." : "Esta demonstração não executa reconhecimento facial."}
            </DialogDescription>
          </DialogHeader>

          <div className="overflow-hidden rounded-lg border bg-muted">
            <div className="relative aspect-square max-h-[52vh] w-full">
              <video ref={videoRef} muted playsInline aria-label="Câmera para enquadramento do rosto" className="h-full w-full object-cover" />
              {cameraPronta && <div aria-hidden="true" className="pointer-events-none absolute inset-x-[20%] inset-y-[12%] rounded-full border-2 border-primary" />}
              {!cameraPronta && !erroCamera && <div className="absolute inset-0 flex items-center justify-center bg-muted text-sm text-foreground" role="status">Solicitando acesso à câmera...</div>}
            </div>
          </div>

          {cameraPronta && <BiometriaFeedback fase="CAMERA_PRONTA" />}
          {fase && <BiometriaFeedback fase={fase} />}

          {erroCamera && (
            <div role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              <VideoOff className="mt-0.5 size-4 shrink-0" /><span>{erroCamera}</span>
            </div>
          )}

          {localIntegrado ? (
            <>
              {erroServico && <BiometriaFeedback fase="SERVICO_INDISPONIVEL" />}
              {!erroServico && referenciaLocal === null && <BiometriaFeedback fase="CONECTANDO" />}
              {!erroServico && referenciaLocal !== null && <BiometriaFeedback fase="SERVICO_PRONTO" />}
              {!erroServico && referenciaLocal === false && (
                <div className="space-y-3 rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm">
                  <p className="font-medium text-foreground">Este RE ainda não possui referência nesta sessão do motor local.</p>
                  <label className="flex items-start gap-2 text-xs leading-5 text-foreground">
                    <Checkbox checked={confirmouCadastro} onCheckedChange={(valor) => setConfirmouCadastro(valor === true)} className="mt-0.5" />
                    <span>Conferi presencialmente o colaborador e confirmei que o R.E. {colaboradorRe} está correto.</span>
                  </label>
                  <Button type="button" variant="outline" disabled={!cameraPronta || !confirmouCadastro || cadastrarLocal.isPending} onClick={() => cadastrarLocal.mutate()}>
                    {cadastrarLocal.isPending ? "Analisando cadastro..." : "Cadastrar referência temporária"}
                  </Button>
                </div>
              )}
              {referenciaLocal === true && (
                <div className="text-xs leading-5 text-foreground">
                  <strong>Referência pronta nesta estação.</strong> Ela permanece somente na memória até o serviço biométrico ser encerrado. Cada verificação usa uma nova captura.
                </div>
              )}
            </>
          ) : (
            <div className="space-y-2 text-xs leading-5 text-foreground">
              <BiometriaFeedback fase="DEMO" />
              A demonstração registra apenas que a câmera funcionou e metadados técnicos; nenhuma imagem é enviada ou armazenada.
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setAberto(false)}>Cancelar</Button>
            {localIntegrado ? (
              <Button type="button" disabled={!cameraPronta || referenciaLocal !== true || verificarLocal.isPending || Boolean(erroServico)} onClick={() => verificarLocal.mutate()}>
                {verificarLocal.isPending ? "Verificando identidade..." : "Verificar identidade"}
              </Button>
            ) : (
              <Button type="button" disabled={!cameraPronta || registrarDemo.isPending} onClick={() => registrarDemo.mutate()}>
                {registrarDemo.isPending ? "Registrando..." : "Registrar demonstração"}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
