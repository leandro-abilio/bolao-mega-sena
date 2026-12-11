import Link from "next/link";
import { PoolStatusBadge } from "@/components/admin/pool-status-badge";
import { buttonClasses } from "@/components/ui/button";
import { formatBRL } from "@/lib/money";
import { requireAdmin } from "@/server/auth";
import { prisma } from "@/server/db";
import { getCurrentPool } from "@/server/pool";

export default async function AdminPage() {
  const admin = await requireAdmin();
  const pool = await getCurrentPool();

  if (!pool) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center dark:border-zinc-700 dark:bg-zinc-900">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
          Nenhum bolão configurado
        </h1>
        <p className="max-w-md text-sm text-zinc-500 dark:text-zinc-400">
          Crie o bolão para definir valor da cota, dezenas permitidas e a chave
          PIX.
        </p>
        <Link href="/admin/bolao" className={buttonClasses()}>
          Configurar bolão
        </Link>
      </div>
    );
  }

  const [total, confirmed, inReview, pending] = await Promise.all([
    prisma.entry.count({ where: { poolId: pool.id } }),
    prisma.entry.count({
      where: { poolId: pool.id, status: "CONFIRMED" },
    }),
    prisma.entry.count({
      where: { poolId: pool.id, status: "RECEIPT_SUBMITTED" },
    }),
    prisma.entry.count({
      where: { poolId: pool.id, status: "PENDING_PAYMENT" },
    }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            Visão geral
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Olá, {admin.name}. Este é o resumo do bolão ativo.
          </p>
        </div>
        <PoolStatusBadge status={pool.status} />
      </div>

      <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              {pool.title}
            </h2>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              {pool.contestNumber
                ? `Concurso ${pool.contestNumber} · `
                : ""}
              Cota de {formatBRL(pool.sharePriceCents)}
              {pool.drawDate
                ? ` · Sorteio em ${pool.drawDate.toLocaleDateString("pt-BR")}`
                : ""}
            </p>
          </div>
          <Link
            href="/admin/bolao"
            className={buttonClasses("secondary")}
          >
            Configurar bolão
          </Link>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Inscritos" value={total} />
        <StatCard label="Pagos" value={confirmed} tone="emerald" />
        <StatCard label="Para conferir" value={inReview} tone="amber" />
        <StatCard label="Aguardando PIX" value={pending} />
      </div>

      <section className="rounded-2xl border border-dashed border-zinc-300 p-5 text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
        Próximas etapas: inscrição pública (F3), envio de comprovante (F4) e
        conferência manual dos pagamentos (F4).
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
  tone = "zinc",
}: {
  label: string;
  value: number;
  tone?: "zinc" | "emerald" | "amber";
}) {
  const tones = {
    zinc: "text-zinc-900 dark:text-zinc-50",
    emerald: "text-emerald-600 dark:text-emerald-400",
    amber: "text-amber-600 dark:text-amber-400",
  };

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
        {label}
      </p>
      <p className={`mt-2 text-3xl font-semibold ${tones[tone]}`}>{value}</p>
    </div>
  );
}
