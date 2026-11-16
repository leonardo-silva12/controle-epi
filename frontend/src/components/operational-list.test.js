import { expect, test } from "bun:test";
import { contextoListagem } from "./operational-list";

test("limite confirmado de 500 é atingido independentemente da busca local", () => {
  expect(contextoListagem("success", 500, 120, 500)).toEqual({ carregados: 500, exibidos: 120, limite: 500, limiteAtingido: true });
});
test("499 carregados não indicam limite atingido", () => {
  expect(contextoListagem("success", 499, 0, 500)?.limiteAtingido).toBe(false);
});
test("falha não expõe contagens armazenadas", () => {
  expect(contextoListagem("error", 500, 120, 500)).toBeUndefined();
});
test("carregamento não apresenta contagem provisória", () => {
  expect(contextoListagem("pending", 0, 0, 500)).toBeUndefined();
});
test("sucesso vazio mantém contagens legítimas sem total geral inventado", () => {
  expect(contextoListagem("success", 0, 0, 500)).toEqual({ carregados: 0, exibidos: 0, limite: 500, limiteAtingido: false });
});