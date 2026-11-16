import { describe, expect, test } from "bun:test";
import { classificarPendencia, sinalDeRede } from "./offline-feedback";

describe("UI-06: sinais não autorizam conclusão", () => {
  test("rede online não confirma serviço corporativo", () => { expect(sinalDeRede(true).servicoConfirmado).toBe(false); });
  test("rede online não autoriza retirada digital", () => { expect(sinalDeRede(true).autorizaRetirada).toBe(false); });
  test("offline permanece offline", () => { expect(sinalDeRede(false).rede).toBe("OFFLINE"); });
  test("ausência de sinal permanece incerta", () => { expect(sinalDeRede(undefined).rede).toBe("INCERTA"); });
  test("preparação sem fila é somente dado local", () => { expect(classificarPendencia(undefined)).toBe("DADO_LOCAL"); });
  test("pendência não é conclusão", () => { expect(classificarPendencia("PENDENTE")).toBe("PENDENTE_LOCAL"); });
  test("envio em andamento não é conclusão", () => { expect(classificarPendencia("PENDENTE", true)).toBe("ENVIO_EM_ANDAMENTO"); });
  test("falha é distinta de pendência", () => { expect(classificarPendencia("ERRO")).toBe("FALHA_NO_ENVIO"); });
  test("conflito permanece conflito durante envio de outros itens", () => { expect(classificarPendencia("CONFLITO", true)).toBe("CONFLITO"); });
});