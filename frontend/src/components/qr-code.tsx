import { useMemo } from "react";

import QRCode from "@/vendor/qrcode";
import QRErrorCorrectLevel from "@/vendor/qrcode/QRErrorCorrectLevel";

export function QrCode({ valor, tamanho = 124, titulo = "Código QR" }: { valor: string; tamanho?: number; titulo?: string }) {
  const dados = useMemo(() => {
    // QRCode é uma função construtora da biblioteca vendor (sem tipagem de classe).
    const qr = new (QRCode as unknown as { new (typeNumber: number, errorCorrectLevel: number): { addData(d: string): void; make(): void; getModuleCount(): number; isDark(row: number, col: number): boolean } })(-1, QRErrorCorrectLevel.M);
    qr.addData(valor);
    qr.make();
    const modulos = qr.getModuleCount();
    const margem = 4;
    const partes: string[] = [];

    for (let linha = 0; linha < modulos; linha += 1) {
      for (let coluna = 0; coluna < modulos; coluna += 1) {
        if (qr.isDark(linha, coluna)) {
          partes.push(`M${coluna + margem} ${linha + margem}h1v1h-1z`);
        }
      }
    }

    return { modulos, margem, caminho: partes.join("") };
  }, [valor]);

  const lado = dados.modulos + dados.margem * 2;

  return (
    <svg
      role="img"
      aria-label={titulo}
      width={tamanho}
      height={tamanho}
      viewBox={`0 0 ${lado} ${lado}`}
      shapeRendering="crispEdges"
      className="bg-white"
    >
      <title>{titulo}</title>
      <rect width={lado} height={lado} fill="white" />
      <path d={dados.caminho} fill="black" />
    </svg>
  );
}
