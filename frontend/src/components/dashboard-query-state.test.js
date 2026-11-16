import { describe, expect, test } from "bun:test";
import { dadosFinanceiros } from "./dashboard-query-state";

describe("UI-02: disponibilidade financeira", () => {
  test("consulta em andamento não disponibiliza zero provisório", () => {
    expect(dadosFinanceiros({ status: "pending", data: { custo_total: 0 } })).toBeUndefined();
  });
  test("sucesso preserva custo legitimamente zero em BRL", () => {
    const dados = dadosFinanceiros({ status: "success", data: { custo_total: 0 } });
    expect(dados?.custo_total).toBe(0);
    expect(new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(dados?.custo_total ?? NaN)).toBe("R$\u00a00,00");
  });
  test("sucesso preserva ausência legítima de movimentações", () => {
    expect(dadosFinanceiros({ status: "success", data: { retiradas_total: 0, retiradas: [] } })).toEqual({ retiradas_total: 0, retiradas: [] });
  });
  test("erro não disponibiliza valores protegidos em cache", () => {
    expect(dadosFinanceiros({ status: "error", data: { custo_total: 1234 } })).toBeUndefined();
  });
  test("falha independente não suprime resultado válido de outra consulta", () => {
    expect(dadosFinanceiros({ status: "error", data: { custo_total: 500 } })).toBeUndefined();
    expect(dadosFinanceiros({ status: "success", data: { custo_total: 125 } })).toEqual({ custo_total: 125 });
  });
});