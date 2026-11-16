import { describe, expect, test } from "bun:test";
import { estadoImportacao } from "./importacao-feedback";

describe("UI-07: limites do contrato global", () => {
  test("falha não permite presumir rollback nem parcialidade comprovada", () => {
    expect(estadoImportacao("error")).toBe("INDETERMINADO");
  });
  test("retorno sem erro confirma apenas operação global", () => {
    expect(estadoImportacao("success")).toBe("CONFIRMACAO_GLOBAL");
  });
  test("processamento em andamento não é sucesso", () => {
    expect(estadoImportacao("pending")).toBe("PROCESSANDO");
  });
  test("sem tentativa não há confirmação", () => {
    expect(estadoImportacao("idle")).toBe("SEM_RESULTADO");
  });
});