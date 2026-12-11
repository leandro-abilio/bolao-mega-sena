"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { FormState } from "@/lib/action-state";
import { MEGA_SENA } from "@/lib/constants";
import { parseDateInput } from "@/lib/date";
import { parseBRLToCents } from "@/lib/money";
import { requireAdmin } from "@/server/auth";
import { prisma } from "@/server/db";
import { saveUpload } from "@/server/storage";

const optionalInt = z.preprocess(
  (value) =>
    value === "" || value === null || value === undefined ? undefined : value,
  z.coerce.number().int().positive().optional(),
);

const poolSchema = z
  .object({
    title: z.string().trim().min(3, "Mínimo de 3 caracteres.").max(120),
    contestNumber: optionalInt,
    drawDate: z.string().optional(),
    sharePrice: z
      .string()
      .refine((value) => parseBRLToCents(value) !== null, "Valor inválido."),
    maxParticipants: optionalInt,
    minNumbers: z.coerce
      .number()
      .int()
      .min(1, "Mínimo de 1 dezena.")
      .max(MEGA_SENA.maxBet, `Máximo de ${MEGA_SENA.maxBet}.`),
    maxNumbers: z.coerce
      .number()
      .int()
      .min(1, "Mínimo de 1 dezena.")
      .max(MEGA_SENA.maxBet, `Máximo de ${MEGA_SENA.maxBet}.`),
    rules: z.string().trim().max(5000).optional(),
    pixKey: z.string().trim().max(200).optional(),
    pixCopyPaste: z.string().trim().max(2000).optional(),
  })
  .refine((data) => data.minNumbers <= data.maxNumbers, {
    message: "O mínimo não pode ser maior que o máximo.",
    path: ["maxNumbers"],
  });

export async function savePoolAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();

  const parsed = poolSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return {
      error: "Revise os campos destacados.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;
  const sharePriceCents = parseBRLToCents(data.sharePrice);
  if (sharePriceCents === null) {
    return { fieldErrors: { sharePrice: ["Valor inválido."] } };
  }

  let pixQrCodePath: string | undefined;
  const qrCodeFile = formData.get("pixQrCode");

  if (qrCodeFile instanceof File && qrCodeFile.size > 0) {
    try {
      const saved = await saveUpload(qrCodeFile, "pix", {
        maxBytes: 2 * 1024 * 1024,
        allowed: ["image/jpeg", "image/png"],
      });
      pixQrCodePath = saved.path;
    } catch (error) {
      return {
        fieldErrors: {
          pixQrCode: [
            error instanceof Error ? error.message : "Falha no upload do QR Code.",
          ],
        },
      };
    }
  }

  const payload = {
    title: data.title,
    contestNumber: data.contestNumber ?? null,
    drawDate: data.drawDate ? parseDateInput(data.drawDate) : null,
    sharePriceCents,
    maxParticipants: data.maxParticipants ?? null,
    minNumbers: data.minNumbers,
    maxNumbers: data.maxNumbers,
    rules: data.rules || null,
    pixKey: data.pixKey || null,
    pixCopyPaste: data.pixCopyPaste || null,
    ...(pixQrCodePath ? { pixQrCodePath } : {}),
  };

  const current = await prisma.pool.findFirst({
    orderBy: { createdAt: "desc" },
  });

  if (current) {
    await prisma.pool.update({ where: { id: current.id }, data: payload });
  } else {
    await prisma.pool.create({
      data: { ...payload, status: "DRAFT" },
    });
  }

  revalidatePath("/admin");
  revalidatePath("/admin/bolao");

  return { success: "Bolão salvo com sucesso." };
}

export async function setPoolStatusAction(formData: FormData): Promise<void> {
  await requireAdmin();

  const poolId = String(formData.get("poolId") ?? "");
  const status = String(formData.get("status") ?? "");

  if (!poolId || !["OPEN", "CLOSED"].includes(status)) {
    throw new Error("Dados inválidos para alterar o status.");
  }

  await prisma.pool.update({
    where: { id: poolId },
    data: { status },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/bolao");
}
