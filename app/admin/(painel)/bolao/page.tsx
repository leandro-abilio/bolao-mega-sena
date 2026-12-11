import { PoolStatusBadge } from "@/components/admin/pool-status-badge";
import { Button } from "@/components/ui/button";
import { toDateInputValue } from "@/lib/date";
import { centsToBRLInput } from "@/lib/money";
import { setPoolStatusAction } from "@/server/actions/pool";
import { requireAdmin } from "@/server/auth";
import { getCurrentPool } from "@/server/pool";
import { PoolForm, type PoolFormValues } from "./pool-form";

export default async function PoolPage() {
  await requireAdmin();
  const pool = await getCurrentPool();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            Bolão
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Configurações do bolão ativo.
          </p>
        </div>
        {pool ? <PoolStatusBadge status={pool.status} /> : null}
      </div>

      {pool ? (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div>
            <p className="font-medium text-zinc-900 dark:text-zinc-50">
              {pool.status === "OPEN"
                ? "Inscrições abertas"
                : "Inscrições fechadas"}
            </p>
            <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
              {pool.status === "OPEN"
                ? "Participantes já podem se inscrever."
                : "Abra as inscrições quando o bolão estiver configurado."}
            </p>
          </div>
          <form action={setPoolStatusAction}>
            <input type="hidden" name="poolId" value={pool.id} />
            <input
              type="hidden"
              name="status"
              value={pool.status === "OPEN" ? "CLOSED" : "OPEN"}
            />
            <Button
              type="submit"
              variant={pool.status === "OPEN" ? "danger" : "primary"}
            >
              {pool.status === "OPEN"
                ? "Fechar inscrições"
                : "Abrir inscrições"}
            </Button>
          </form>
        </section>
      ) : null}

      <PoolForm
        initialValues={toInitialValues(pool)}
        pixQrCodeUrl={
          pool?.pixQrCodePath
            ? `/api/pix-qr?v=${pool.updatedAt.getTime()}`
            : null
        }
      />
    </div>
  );
}

function toInitialValues(
  pool: Awaited<ReturnType<typeof getCurrentPool>>,
): PoolFormValues {
  return {
    title: pool?.title ?? "",
    contestNumber: pool?.contestNumber?.toString() ?? "",
    drawDate: toDateInputValue(pool?.drawDate),
    sharePrice: pool ? centsToBRLInput(pool.sharePriceCents) : "10,00",
    maxParticipants: pool?.maxParticipants?.toString() ?? "",
    minNumbers: String(pool?.minNumbers ?? 6),
    maxNumbers: String(pool?.maxNumbers ?? 15),
    rules: pool?.rules ?? "",
    pixKey: pool?.pixKey ?? "",
    pixCopyPaste: pool?.pixCopyPaste ?? "",
  };
}
