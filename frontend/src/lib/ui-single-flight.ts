// In-memory interaction guard only; not backend idempotency or authorization.
export function createUiSingleFlight() {
  let busy = false;
  return {
    get busy() { return busy; },
    async run<T>(operation: () => Promise<T>): Promise<T | undefined> {
      if (busy) return undefined;
      busy = true;
      try { return await operation(); }
      finally { busy = false; }
    },
  };
}

export function emailSendConfirmed(result: { status?: string } | null) {
  return result?.status === "ENVIADO";
}

export function valeDecisionConfirmed(result: { vale_id?: string; status?: string; decisao_em?: string } | null, id: string, decision: "ABONAR" | "NAO_ABONAR") {
  return result?.vale_id === id && result.status === (decision === "ABONAR" ? "ABONADO" : "NAO_ABONADO") && Boolean(result.decisao_em);
}