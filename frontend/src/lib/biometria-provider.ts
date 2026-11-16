import { supabase } from "@/integrations/supabase/client";

/**
 * Contrato interno da Central para motores biometricos.
 * Um provedor real deve ser chamado por backend/Edge Function; segredos e tokens
 * de longa duracao nunca devem ficar no navegador.
 */
export type ResultadoBiometriaPadronizado = {
  verificacaoId: string;
  resultado: "DEMONSTRACAO" | "APROVADA" | "REPROVADA" | "ERRO" | "EXCECAO";
  validoAte: string;
};

export type MetadadosCameraPiloto = {
  camera_acessada: boolean;
  imagem_armazenada: false;
  facing_mode: string | null;
  largura: number | null;
  altura: number | null;
  navegador: string;
  idioma: string;
};

export async function registrarDemonstracaoBiometrica({
  retiradaId,
  capturadoEm,
  metadados,
}: {
  retiradaId: string;
  capturadoEm: string;
  metadados: MetadadosCameraPiloto;
}): Promise<ResultadoBiometriaPadronizado> {
  const { data, error } = await supabase.rpc("registrar_verificacao_biometrica_demo", {
    _retirada_id: retiradaId,
    _capturado_em: capturadoEm,
    _metadados: metadados,
  });
  if (error) throw error;
  const resultado = data?.[0];
  if (!resultado) throw new Error("O servidor não retornou o registro da demonstração biométrica.");
  return {
    verificacaoId: resultado.verificacao_id,
    resultado: resultado.resultado as ResultadoBiometriaPadronizado["resultado"],
    validoAte: resultado.valido_ate,
  };
}
