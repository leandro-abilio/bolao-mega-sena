import Link from "next/link";
import { EntryStatusBadge } from "@/components/entry-status-badge";
import { buttonClasses } from "@/components/ui/button";
import { requireAdmin } from "@/server/auth";
import { prisma } from "@/server/db";
import { getCurrentPool } from "@/server/pool";

export const metadata = {
  title: "Participantes · Admin",
};

export const instant = false;

const STATUS_FILTERS = [
  "PENDING_PAYMENT",
  "RECEIPT_SUBMITTED",
  "CONFIRMED",
  "REJECTED",
  "CANCELLED",
] as const;

export default async function ParticipantsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireAdmin();

  const { status: statusParam } = await searchParams;
  const status = STATUS_FILTERS.find((item) => item === statusParam);
  const pool = await getCurrentPool();

  if (!pool) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
        Nenhum bolão configurado. Crie o bolão em{" "}
        <Link href="/admin/bolao" className="underline underline-offset-4">
          /admin/bolao
        </Link>
        .
      </div>
    );
  }

  const [all, pending, submitted, confirmed, rejected, entries] =
    await Promise.all([
      prisma.entry.count({ where: { poolId: pool.id } }),
      prisma.entry.count({
        where: { poolId: pool.id, status: "PENDING_PAYMENT" },
      }),
      prisma.entry.count({
        where: { poolId: pool.id, status: "RECEIPT_SUBMITTED" },
      }),
      prisma.entry.count({
        where: { poolId: pool.id, status: "CONFIRMED" },
      }),
      prisma.entry.count({
        where: { poolId: pool.id, status: "REJECTED" },
      }),
      prisma.entry.findMany({
        where: { poolId: pool.id, ...(status ? { status } : {}) },
        include: {
          _count: { select: { numbers: true, receipts: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);

  const tabs = [
    { value: "", label: "Todos", count: all },
    { value: "RECEIPT_SUBMITTED", label: "Para conferir", count: submitted },
    { value: "CONFIRMED", label: "Confirmados", count: confirmed },
    { value: "PENDING_PAYMENT", label: "Aguardando PIX", count: pending },
    { value: "REJECTED", label: "Rejeitados", count: rejected },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            Participantes
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {pool.title} · {all} inscrito(s)
          </p>
        </div>
        <Link href="/admin/dezenas" className={buttonClasses("secondary")}>
          Ver dezenas
        </Link>
      </div>

      <div className="flex flex-wrap gap-1 rounded-lg border border-zinc-200 bg-white p-1 text-sm dark:border-zinc-800 dark:bg-zinc-900">
        {tabs.map((tab) => {
          const active = tab.value === (status ?? "");
          const href = tab.value
            ? `/admin/participantes?status=${tab.value}`
            : "/admin/participantes";

          return (
            <Link
              key={tab.value || "todos"}
              href={href}
              className={`rounded-md px-3 py-1.5 transition ${
                active
                  ? "bg-zinc-900 font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              {tab.label} ({tab.count})
            </Link>
          );
        })}
      </div>

      {entries.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
          Nenhuma inscrição nesse filtro.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-50">
                    {entry.fullName}
                  </p>
                  <EntryStatusBadge status={entry.status} />
                </div>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  {entry._count.numbers} dezena(s) ·{" "}
                  {entry._count.receipts} comprovante(s) ·{" "}
                  {entry.createdAt.toLocaleString("pt-BR")}
                </p>
              </div>
              <Link
                href={`/admin/participantes/${entry.id}`}
                className={buttonClasses("secondary", "h-9 px-3 text-xs")}
              >
                Abrir
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
