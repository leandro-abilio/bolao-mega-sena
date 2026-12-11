"use client";

import Image from "next/image";
import { useActionState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/form";
import type { FormState } from "@/lib/action-state";
import { savePoolAction } from "@/server/actions/pool";

export type PoolFormValues = {
  title: string;
  contestNumber: string;
  drawDate: string;
  sharePrice: string;
  maxParticipants: string;
  minNumbers: string;
  maxNumbers: string;
  rules: string;
  pixKey: string;
  pixCopyPaste: string;
};

export function PoolForm({
  initialValues,
  pixQrCodeUrl,
}: {
  initialValues: PoolFormValues;
  pixQrCodeUrl: string | null;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    savePoolAction,
    {},
  );
  const errors = state.fieldErrors;

  return (
    <form action={action} className="flex flex-col gap-6">
      {state.error ? <Banner tone="error">{state.error}</Banner> : null}
      {state.success ? (
        <Banner tone="success">{state.success}</Banner>
      ) : null}

      <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
          Dados do bolão
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field
            label="Título"
            htmlFor="title"
            error={errors?.title?.[0]}
            className="sm:col-span-2"
          >
            <Input
              id="title"
              name="title"
              defaultValue={initialValues.title}
              placeholder="Bolão da Mega do trabalho"
              maxLength={120}
              required
            />
          </Field>

          <Field
            label="Número do concurso"
            htmlFor="contestNumber"
            error={errors?.contestNumber?.[0]}
            hint="Opcional."
          >
            <Input
              id="contestNumber"
              name="contestNumber"
              type="number"
              min={1}
              defaultValue={initialValues.contestNumber}
              placeholder="2800"
            />
          </Field>

          <Field
            label="Data do sorteio"
            htmlFor="drawDate"
            error={errors?.drawDate?.[0]}
            hint="Opcional."
          >
            <Input
              id="drawDate"
              name="drawDate"
              type="date"
              defaultValue={initialValues.drawDate}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
          Valores e limites
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field
            label="Valor da cota (R$)"
            htmlFor="sharePrice"
            error={errors?.sharePrice?.[0]}
            hint="Use vírgula para centavos: 10,00."
          >
            <Input
              id="sharePrice"
              name="sharePrice"
              inputMode="decimal"
              defaultValue={initialValues.sharePrice}
              placeholder="10,00"
              required
            />
          </Field>

          <Field
            label="Máximo de participantes"
            htmlFor="maxParticipants"
            error={errors?.maxParticipants?.[0]}
            hint="Deixe vazio para não limitar."
          >
            <Input
              id="maxParticipants"
              name="maxParticipants"
              type="number"
              min={1}
              defaultValue={initialValues.maxParticipants}
              placeholder="50"
            />
          </Field>

          <Field
            label="Mínimo de dezenas"
            htmlFor="minNumbers"
            error={errors?.minNumbers?.[0]}
          >
            <Input
              id="minNumbers"
              name="minNumbers"
              type="number"
              min={1}
              max={20}
              defaultValue={initialValues.minNumbers}
              required
            />
          </Field>

          <Field
            label="Máximo de dezenas"
            htmlFor="maxNumbers"
            error={errors?.maxNumbers?.[0]}
            hint="Máximo 20 (regra da Mega Sena)."
          >
            <Input
              id="maxNumbers"
              name="maxNumbers"
              type="number"
              min={1}
              max={20}
              defaultValue={initialValues.maxNumbers}
              required
            />
          </Field>
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
          Pagamento PIX
        </h2>

        <div className="mt-4 flex flex-col gap-4">
          <Field
            label="Chave PIX"
            htmlFor="pixKey"
            error={errors?.pixKey?.[0]}
            hint="Chave que receberá os pagamentos do bolão."
          >
            <Input
              id="pixKey"
              name="pixKey"
              defaultValue={initialValues.pixKey}
              placeholder="email@exemplo.com ou chave aleatória"
            />
          </Field>

          <Field
            label="PIX copia-e-cola"
            htmlFor="pixCopyPaste"
            error={errors?.pixCopyPaste?.[0]}
            hint="Opcional: cole aqui o código gerado pelo banco."
          >
            <Textarea
              id="pixCopyPaste"
              name="pixCopyPaste"
              defaultValue={initialValues.pixCopyPaste}
              className="min-h-20 font-mono text-xs"
              placeholder="00020126..."
            />
          </Field>

          <Field
            label="QR Code PIX (imagem)"
            htmlFor="pixQrCode"
            error={errors?.pixQrCode?.[0]}
            hint="JPG ou PNG, até 2 MB. O QR aparece na página de pagamento do participante."
          >
            <div className="flex flex-wrap items-center gap-4">
              {pixQrCodeUrl ? (
                <Image
                  src={pixQrCodeUrl}
                  alt="QR Code PIX atual"
                  width={128}
                  height={128}
                  unoptimized
                  className="rounded-lg border border-zinc-200 bg-white p-2 dark:border-zinc-700"
                />
              ) : (
                <div className="flex h-32 w-32 items-center justify-center rounded-lg border border-dashed border-zinc-300 p-3 text-center text-xs text-zinc-500 dark:border-zinc-700">
                  Nenhum QR cadastrado
                </div>
              )}
              <input
                id="pixQrCode"
                name="pixQrCode"
                type="file"
                accept="image/jpeg,image/png"
                className="block w-full max-w-xs text-sm text-zinc-600 file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-100 file:px-3 file:py-2 file:text-sm file:font-medium hover:file:bg-zinc-200 dark:text-zinc-400 dark:file:bg-zinc-800 dark:file:text-zinc-200"
              />
            </div>
          </Field>
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
          Regras
        </h2>

        <div className="mt-4">
          <Field
            label="Regras do bolão"
            htmlFor="rules"
            error={errors?.rules?.[0]}
            hint="Texto exibido aos participantes."
          >
            <Textarea
              id="rules"
              name="rules"
              defaultValue={initialValues.rules}
              placeholder="Ex.: o valor da cota é por pessoa; a premiação é dividida igualmente entre as cotas..."
            />
          </Field>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Salvando..." : "Salvar bolão"}
        </Button>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          As alterações valem para o bolão ativo.
        </p>
      </div>
    </form>
  );
}

function Banner({
  tone,
  children,
}: {
  tone: "error" | "success";
  children: ReactNode;
}) {
  const styles =
    tone === "error"
      ? "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300"
      : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300";

  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-lg px-3 py-2 text-sm ${styles}`}
    >
      {children}
    </p>
  );
}
