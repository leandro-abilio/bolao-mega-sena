"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/lib/action-state";
import { MEGA_SENA } from "@/lib/constants";
import { prisma } from "@/server/db";

const baseSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(5, "Informe seu nome completo.")
    .max(120)
    .refine(
      (value) => value.split(/\s+/).length >= 2,
      "Informe nome e sobrenome.",
    ),
  contact: z.string().trim().max(120).optional(),
  consent: z
    .string()
    .refine(
      (value) => value === "on",
      "É necessário aceitar o uso dos dados para participar.",
    ),
});

export async function createEntryAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = baseSchema.safeParse({
    fullName: formData.get("fullName") ?? "",
    contact: formData.get("contact") ?? "",
    consent: formData.get("consent") ?? "",
  });

  if (!parsed.success) {
    return {
      error: "Revise os campos destacados.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const rawNumbers = formData.getAll("numbers").map(String);
  const numbers = rawNumbers.map(Number);

  if (
    numbers.length === 0 ||
    numbers.some(
      (number) =>
        !Number.isInteger(number) ||
        number < MEGA_SENA.minNumber ||
        number > MEGA_SENA.maxNumber,
    )
  ) {
    return {
      fieldErrors: { numbers: ["Escolha dezenas válidas entre 1 e 60."] },
    };
  }

  if (new Set(numbers).size !== numbers.length) {
    return { fieldErrors: { numbers: ["Não repita a mesma dezena."] } };
  }

  const pool = await prisma.pool.findFirst({
    orderBy: { createdAt: "desc" },
  });

  if (!pool || pool.status !== "OPEN") {
    return { error: "As inscrições estão fechadas." };
  }

  if (pool.drawDate && pool.drawDate.getTime() < Date.now()) {
    return { error: "As inscrições estão encerradas." };
  }

  if (numbers.length < pool.minNumbers || numbers.length > pool.maxNumbers) {
    return {
      fieldErrors: {
        numbers: [
          `Escolha entre ${pool.minNumbers} e ${pool.maxNumbers} dezenas.`,
        ],
      },
    };
  }

  if (pool.maxParticipants) {
    const total = await prisma.entry.count({
      where: { poolId: pool.id, status: { not: "CANCELLED" } },
    });

    if (total >= pool.maxParticipants) {
      return { error: "O bolão atingiu o limite de participantes." };
    }
  }

  const entry = await prisma.entry.create({
    data: {
      poolId: pool.id,
      fullName: parsed.data.fullName,
      contact: parsed.data.contact || null,
      accessToken: randomBytes(24).toString("base64url"),
      consentAt: new Date(),
      numbers: {
        create: numbers
          .sort((a, b) => a - b)
          .map((number) => ({ number })),
      },
    },
  });

  redirect(`/inscricao/${entry.accessToken}`);
}
