import { describe, expect, test } from "bun:test";
import { createUiSingleFlight, emailSendConfirmed, valeDecisionConfirmed } from "./ui-single-flight";

describe("UI-10: proteção temporária de interação", () => {
  test("cliques/Enter simultâneos invocam uma única operação", async () => {
    const gate = createUiSingleFlight(); let calls = 0; let release;
    const response = new Promise(resolve => { release = resolve; });
    const operation = () => { calls++; return response; };
    const first = gate.run(operation);
    await Promise.all([gate.run(operation), gate.run(operation), gate.run(operation)]);
    expect(calls).toBe(1); expect(gate.busy).toBe(true);
    release("ok"); await first;
    await gate.run(async () => { calls++; }); expect(calls).toBe(2);
  });
  test("falha libera nova operação sem retry automático", async () => {
    const gate = createUiSingleFlight(); let calls = 0;
    await expect(gate.run(async () => { calls++; throw new Error("resposta perdida"); })).rejects.toThrow();
    expect(calls).toBe(1); expect(gate.busy).toBe(false);
    await gate.run(async () => { calls++; }); expect(calls).toBe(2);
  });
  test("retorno de envio vazio não comprova envio", () => {
    expect(emailSendConfirmed(null)).toBe(false); expect(emailSendConfirmed({})).toBe(false);
    expect(emailSendConfirmed({status:"ENVIADO"})).toBe(true);
  });
  test("decisão exige identidade, status e data retornados", () => {
    expect(valeDecisionConfirmed(null, "v1", "ABONAR")).toBe(false);
    expect(valeDecisionConfirmed({vale_id:"v2",status:"ABONADO",decisao_em:"2026-11-13"},"v1","ABONAR")).toBe(false);
    expect(valeDecisionConfirmed({vale_id:"v1",status:"ABONADO",decisao_em:"2026-11-13"},"v1","NAO_ABONAR")).toBe(false);
    expect(valeDecisionConfirmed({vale_id:"v1",status:"NAO_ABONADO",decisao_em:"2026-11-13"},"v1","NAO_ABONAR")).toBe(true);
  });
});