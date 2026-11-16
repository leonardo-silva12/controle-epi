import { describe, expect, test } from "bun:test";
import { possuiComprovanteRecebimento } from "./biometria-feedback";

describe("UI-04: conclusão comprovada, não captura ou verificação", () => {
  test("captura não comprova conclusão", () => {
    expect(possuiComprovanteRecebimento({ capturado_em: "2026-11-13T12:40:00Z" })).toBe(false);
  });
  test("aprovação biométrica não comprova conclusão", () => {
    expect(possuiComprovanteRecebimento({ resultado: "APROVADA", verificacao_id: "verificacao-teste" })).toBe(false);
  });
  test("demonstração não comprova conclusão", () => {
    expect(possuiComprovanteRecebimento({ resultado: "DEMONSTRACAO" })).toBe(false);
  });
  test("retorno vazio não comprova conclusão", () => {
    expect(possuiComprovanteRecebimento(null)).toBe(false);
    expect(possuiComprovanteRecebimento({ aceite_id: "", protocolo: "" })).toBe(false);
  });
  test("comprovante retornado pela confirmação comprova conclusão", () => {
    expect(possuiComprovanteRecebimento({ aceite_id: "aceite-teste", protocolo: "ACE-TESTE" })).toBe(true);
  });
});