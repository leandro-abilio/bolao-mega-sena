"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "@/lib/action-state";
import { prisma } from "@/server/db";
import { saveUpload } from "@/server/storage";

const MAX_RECEIPT_BYTES = 5 * 1024 * 1024;

export async function uploadReceiptAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const token = String(formData.get("token") ?? "");
  if (!token) {
    return { error: "Link inválido." };
  }

  const entry = await prisma.entry.findUnique({
    where: { accessToken: token },
  });

  if (!entry) {
    return { error: "Inscrição não encontrada." };
  }

  if (entry.status === "CONFIRMED") {
    return { error: "O pagamento desta inscrição já foi confirmado." };
  }

  if (entry.status === "CANCELLED") {
    return { error: "Esta inscrição foi cancelada." };
  }

  if (entry.status === "RECEIPT_SUBMITTED") {
    return {
      error:
        "Seu comprovante já está em análise. Aguarde a conferência do organizador.",
    };
  }

  const file = formData.get("receipt");
  if (!(file instanceof File)) {
    return { fieldErrors: { receipt: ["Selecione o comprovante."] } };
  }

  let saved;
  try {
    saved = await saveUpload(file, `receipts/${entry.id}`, {
      maxBytes: MAX_RECEIPT_BYTES,
      allowed: ["image/jpeg", "image/png", "application/pdf"],
    });
  } catch (error) {
    return {
      fieldErrors: {
        receipt: [
          error instanceof Error ? error.message : "Falha ao salvar o arquivo.",
        ],
      },
    };
  }

  await prisma.$transaction([
    prisma.receipt.create({
      data: {
        entryId: entry.id,
        filePath: saved.path,
        mimeType: saved.mime,
        sizeBytes: saved.size,
      },
    }),
    prisma.entry.update({
      where: { id: entry.id },
      data: { status: "RECEIPT_SUBMITTED", rejectionReason: null },
    }),
  ]);

  revalidatePath(`/inscricao/${token}`);

  return { success: "Comprovante enviado. O organizador vai conferir." };
}
