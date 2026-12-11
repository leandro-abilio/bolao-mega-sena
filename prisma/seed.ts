import "dotenv/config";

import bcrypt from "bcryptjs";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../lib/generated/prisma/client";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});
const prisma = new PrismaClient({ adapter });

const ADMIN_EMAIL = "admin@bolao.local";
const ADMIN_PASSWORD = "admin123";

async function main() {
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);

  const admin = await prisma.adminUser.upsert({
    where: { email: ADMIN_EMAIL },
    update: {},
    create: {
      name: "Administrador",
      email: ADMIN_EMAIL,
      passwordHash,
    },
  });

  const openPool = await prisma.pool.findFirst({
    where: { status: "OPEN" },
  });

  if (!openPool) {
    await prisma.pool.create({
      data: {
        title: "Bolão de exemplo",
        sharePriceCents: 1000,
        maxParticipants: 50,
        minNumbers: 6,
        maxNumbers: 15,
        rules:
          "Bolão de exemplo para desenvolvimento. Configure o bolão real no painel do admin.",
        status: "OPEN",
      },
    });
  }

  console.log("Seed concluído.");
  console.log(`Admin: ${admin.email}`);
  console.log(`Senha: ${ADMIN_PASSWORD} (troque em produção)`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
