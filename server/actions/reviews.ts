"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/server/auth";
import { prisma } from "@/server/db";

export async function reviewEntryAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();

  const entryId = String(formData.get("entryId") ?? "");
  const decision = String(formData.get("decision") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();

  if (!entryId || !["APPROVE", "REJECT"].includes(decision)) {
    throw new Error("Dados inválidos para revisar a inscrição.");
  }

  if (decision === "REJECT" && reason.length < 3) {
    throw new Error("Informe o motivo da rejeição.");
  }

  const entry = await prisma.entry.findUnique({ where: { id: entryId } });
  if (!entry) {
    throw new Error("Inscrição não encontrada.");
  }

  const status = decision === "APPROVE" ? "CONFIRMED" : "REJECTED";

  await prisma.$transaction([
    prisma.entry.update({
      where: { id: entry.id },
      data: {
        status,
        rejectionReason: decision === "REJECT" ? reason : null,
        reviewedAt: new Date(),
        reviewedById: admin.id,
      },
    }),
    prisma.auditLog.create({
      data: {
        adminId: admin.id,
        entity: "Entry",
        entityId: entry.id,
        action: decision,
        details: JSON.stringify({
          from: entry.status,
          to: status,
          reason: reason || null,
        }),
      },
    }),
  ]);

  revalidatePath("/admin/participantes");
  revalidatePath(`/admin/participantes/${entry.id}`);
  revalidatePath(`/inscricao/${entry.accessToken}`);
}
