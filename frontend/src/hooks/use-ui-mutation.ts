import { useRef } from "react";
import { useMutation, type UseMutationOptions, type MutateOptions } from "@tanstack/react-query";
import { createUiSingleFlight } from "@/lib/ui-single-flight";

// Preserve mutation contracts/callbacks; gate only UI dispatches in this mounted instance.
export function useUiMutation<TData = unknown, TError = Error, TVariables = void, TContext = unknown>(options: UseMutationOptions<TData, TError, TVariables, TContext>) {
  const mutation = useMutation(options);
  const gate = useRef(createUiSingleFlight());
  return {
    ...mutation,
    isDispatching: () => gate.current.busy,
    mutate: (variables: TVariables, callbacks?: MutateOptions<TData, TError, TVariables, TContext>) => {
      void gate.current.run(() => mutation.mutateAsync(variables, callbacks)).catch(() => undefined);
    },
  };
}