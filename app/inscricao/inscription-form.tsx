"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, Input } from "@/components/ui/form";
import type { FormState } from "@/lib/action-state";
import { createEntryAction } from "@/server/actions/entries";

const NUMBERS = Array.from({ length: 60 }, (_, index) => index + 1);

export function InscriptionForm({
  minNumbers,
  maxNumbers,
}: {
  minNumbers: number;
  maxNumbers: number;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    createEntryAction,
    {},
  );
  const [selected, setSelected] = useState<number[]>([]);
  const errors = state.fieldErrors;
  const atLimit = selected.length >= maxNumbers;

  function toggle(number: number) {
    setSelected((current) => {
      if (current.includes(number)) {
        return current.filter((item) => item !== number);
      }
      if (current.length >= maxNumbers) {
        return current;
      }
      return [...current, number];
    });
  }

  return (
    <form action={action} className="mt-8 flex flex-col gap-6">
      {state.error ? (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300"
        >
          {state.error}
        </p>
      ) : null}

      <fieldset className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <legend className="px-1 text-base font-semibold text-zinc-900 dark:text-zinc-50">
          Suas dezenas
        </legend>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Escolha de {minNumbers} a {maxNumbers} números.
        </p>

        <div className="mt-4 grid grid-cols-10 gap-1.5 sm:gap-2">
          {NUMBERS.map((number) => {
            const checked = selected.includes(number);
            const disabled = !checked && atLimit;

            return (
              <label key={number} className="cursor-pointer">
                <input
                  type="checkbox"
                  name="numbers"
                  value={number}
                  checked={checked}
                  onChange={() => toggle(number)}
                  disabled={disabled}
                  className="peer sr-only"
                />
                <span className="flex aspect-square select-none items-center justify-center rounded-full border border-zinc-200 bg-white text-[10px] font-medium text-zinc-600 transition hover:border-emerald-400 peer-checked:border-emerald-600 peer-checked:bg-emerald-600 peer-checked:text-white peer-disabled:cursor-not-allowed peer-disabled:opacity-30 sm:text-xs dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:peer-checked:bg-emerald-500 dark:peer-checked:text-emerald-950">
                  {String(number).padStart(2, "0")}
                </span>
              </label>
            );
          })}
        </div>

        <div className="mt-3 flex items-center justify-between gap-3 text-sm">
          <span
            className={
              selected.length < minNumbers
                ? "text-amber-600 dark:text-amber-400"
                : "text-zinc-500 dark:text-zinc-400"
            }
          >
            {selected.length} selecionada(s) · mínimo {minNumbers}
          </span>
          {selected.length > 0 ? (
            <button
              type="button"
              onClick={() => setSelected([])}
              className="text-xs text-zinc-500 underline underline-offset-4 hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              Limpar
            </button>
          ) : null}
        </div>

        <div className="mt-2">
          <FieldError>{errors?.numbers?.[0]}</FieldError>
        </div>
      </fieldset>

      <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
          Seus dados
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field
            label="Nome completo"
            htmlFor="fullName"
            error={errors?.fullName?.[0]}
            className="sm:col-span-2"
          >
            <Input
              id="fullName"
              name="fullName"
              autoComplete="name"
              maxLength={120}
              placeholder="Maria da Silva"
              required
            />
          </Field>

          <Field
            label="Contato (opcional)"
            htmlFor="contact"
            error={errors?.contact?.[0]}
            hint="E-mail ou WhatsApp para o organizador falar com você."
            className="sm:col-span-2"
          >
            <Input
              id="contact"
              name="contact"
              maxLength={120}
              placeholder="(27) 99999-0000"
            />
          </Field>
        </div>

        <div className="mt-4">
          <label className="flex items-start gap-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
            <input
              type="checkbox"
              name="consent"
              required
              className="mt-1 h-4 w-4 rounded border-zinc-300 accent-emerald-600 dark:border-zinc-600"
            />
            <span>
              Autorizo o uso do meu nome e contato para a organização deste
              bolão. Os dados não serão divulgados publicamente.
            </span>
          </label>
          <div className="mt-1">
            <FieldError>{errors?.consent?.[0]}</FieldError>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Enviando..." : "Confirmar inscrição"}
        </Button>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Você receberá um link privado para acompanhar sua inscrição.
        </p>
      </div>
    </form>
  );
}
