import "server-only";

import { cache } from "react";
import { prisma } from "@/server/db";

/**
 * Um bolão ativo por vez no MVP: a tela sempre trabalha com o mais recente.
 */
export const getCurrentPool = cache(async () => {
  return prisma.pool.findFirst({
    orderBy: { createdAt: "desc" },
  });
});
