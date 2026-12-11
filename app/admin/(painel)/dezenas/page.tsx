import Link from "next/link";
import { PoolStatusBadge } from "@/components/admin/pool-status-badge";
import { requireAdmin } from "@/server/auth";
import { prisma } from "@/server/db";
import { getCurrentPool } from "@/server/pool";

export const metadata = {
  title: "Dezenas · Admin",
};

export const instant = false;

export default async function NumbersPage({
  searchParams,
}: {
  searchParams: Promise<{ escopo?: string }>;
}) {
  await requireAdmin();
  const { escopo } = await searchParams;
  const onlyConfirmed = escopo === "confirmados";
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

  const entryWhere = {
    poolId: pool.id,
    ...(onlyConfirmed ? { status: "CONFIRMED" } : {}),
  };

  const [totalAll, totalConfirmed, grouped, numbersChosen] = await Promise.all(
    [
      prisma.entry.count({ where: { poolId: pool.id } }),
      prisma.entry.count({
        where: { poolId: pool.id, status: "CONFIRMED" },
      }),
      prisma.entryNumber.groupBy({
        by: ["number"],
        where: { entry: { is: entryWhere } },
        _count: { number: true },
      }),
      prisma.entryNumber.count({ where: { entry: { is: entryWhere } } }),
    ],
  );

  const totalEntries = onlyConfirmed ? totalConfirmed : totalAll;
  const countByNumber = new Map(
    grouped.map((row) => [row.number, row._count.number]),
  );
  const counts = Array.from({ length: 60 }, (_, index) => ({
    number: index + 1,
    count: countByNumber.get(index + 1) ?? 0,
  }));
  const maxCount = Math.max(1, ...counts.map((item) => item.count));
  const ranking = [...counts]
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count || a.number - b.number)
    .slice(0, 10);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            Dezenas
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {pool.title} · {totalEntries} inscrito(s) · {numbersChosen}{" "}
            dezena(s) marcada(s)
          </p>
        </div>
        <PoolStatusBadge status={pool.status} />
      </div>

      <div className="inline-flex w-fit rounded-lg border border-zinc-200 bg-white p-1 text-sm dark:border-zinc-800 dark:bg-zinc-900">
        <Link
          href="/admin/dezenas"
          className={`rounded-md px-3 py-1.5 transition ${
            onlyConfirmed
              ? "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              : "bg-zinc-900 font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
          }`}
        >
          Todos ({totalAll})
        </Link>
        <Link
          href="/admin/dezenas?escopo=confirmados"
          className={`rounded-md px-3 py-1.5 transition ${
            onlyConfirmed
              ? "bg-zinc-900 font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
              : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          }`}
        >
          Confirmados ({totalConfirmed})
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
              Mapa de calor
            </h2>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              mais escuro = mais escolhida
            </span>
          </div>

          <div className="mt-4 grid grid-cols-10 gap-1.5">
            {counts.map(({ number, count }) => {
              const intensity = count / maxCount;
              const strong = count > 0 && intensity > 0.45;

              return (
                <div
                  key={number}
                  className="flex aspect-square flex-col items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-[10px] leading-none text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400"
                  style={
                    count > 0
                      ? {
                          backgroundColor: `rgba(5, 150, 105, ${0.18 + intensity * 0.72})`,
                          borderColor: "transparent",
                          color: strong ? "#ffffff" : undefined,
                        }
                      : undefined
                  }
                >
                  <span className="font-medium">
                    {String(number).padStart(2, "0")}
                  </span>
                  {count > 0 ? (
                    <span className="mt-0.5 font-semibold">{count}</span>
                  ) : null}
                </div>
              );
            })}
          </div>

          {totalEntries === 0 ? (
            <p className="mt-4 text-sm text-zinc-500 dark:text-zinc-400">
              Nenhuma inscrição {onlyConfirmed ? "confirmada" : "registrada"}{" "}
              ainda.
            </p>
          ) : null}
        </section>

        <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
            Top 10
          </h2>

          {ranking.length === 0 ? (
            <p className="mt-4 text-sm text-zinc-500 dark:text-zinc-400">
              Sem dezenas escolhidas.
            </p>
          ) : (
            <ol className="mt-4 flex flex-col gap-3">
              {ranking.map((item, index) => {
                const percent =
                  totalEntries > 0
                    ? Math.round((item.count / totalEntries) * 100)
                    : 0;

                return (
                  <li
                    key={item.number}
                    className="flex items-center gap-2.5"
                  >
                    <span className="w-4 text-right text-xs text-zinc-400">
                      {index + 1}
                    </span>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-semibold text-white dark:bg-emerald-500 dark:text-emerald-950">
                      {String(item.number).padStart(2, "0")}
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                      <div
                        className="h-full rounded-full bg-emerald-500"
                        style={{
                          width: `${Math.max(6, (item.count / maxCount) * 100)}%`,
                        }}
                      />
                    </div>
                    <span className="w-16 text-right text-xs text-zinc-500 dark:text-zinc-400">
                      {item.count} · {percent}%
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
