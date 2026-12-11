"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/lib/action-state";
import {
  createAdminSession,
  destroyAdminSession,
  verifyPassword,
} from "@/server/auth";
import { prisma } from "@/server/db";

const loginSchema = z.object({
  email: z.email("Informe um e-mail válido."),
  password: z.string().min(1, "Informe a senha."),
});

export async function loginAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = loginSchema.safeParse({
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    password: String(formData.get("password") ?? ""),
  });

  if (!parsed.success) {
    return { error: "Informe e-mail e senha." };
  }

  const admin = await prisma.adminUser.findUnique({
    where: { email: parsed.data.email },
  });

  const validPassword = admin
    ? await verifyPassword(parsed.data.password, admin.passwordHash)
    : false;

  if (!admin || !validPassword) {
    return { error: "E-mail ou senha incorretos." };
  }

  await createAdminSession(admin.id);
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await destroyAdminSession();
  redirect("/admin/login");
}
