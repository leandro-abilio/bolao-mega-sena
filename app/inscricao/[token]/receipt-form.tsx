"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/form";
import type { FormState } from "@/lib/action-state";
import { uploadReceiptAction } from "@/server/actions/receipts";

export function ReceiptForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    uploadReceiptAction,
    {},
  );

  return (
    <form action={action} className="mt-4 flex flex-col gap-3">
      <input type="hidden" name="token" value={token} />

      <Field
        label="Comprovante"
        htmlFor="receipt"
        error={state.fieldErrors?.receipt?.[0]}
        hint="JPG, PNG ou PDF, até 5 MB."
      >
        <input
          id="receipt"
          name="receipt"
          type="file"
          accept="image/jpeg,image/png,application/pdf"
          required
          className="block w-full text-sm text-zinc-600 file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-100 file:px-3 file:py-2 file:text-sm file:font-medium hover:file:bg-zinc-200 dark:text-zinc-400 dark:file:bg-zinc-800 dark:file:text-zinc-200"
        />
      </Field>

      {state.error ? (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300"
        >
          {state.error}
        </p>
      ) : null}

      {state.success ? (
        <p
          role="status"
          className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
        >
          {state.success}
        </p>
      ) : null}

      <Button type="submit" disabled={pending} className="self-start">
        {pending ? "Enviando..." : "Enviar comprovante"}
      </Button>
    </form>
  );
}
