import {
  POOL_STATUS_LABELS,
  type PoolStatus,
} from "@/lib/constants";

const STYLES: Record<PoolStatus, string> = {
  DRAFT:
    "border-zinc-300 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  OPEN:
    "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300",
  CLOSED:
    "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300",
  FINISHED:
    "border-zinc-300 bg-zinc-100 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400",
};

export function PoolStatusBadge({ status }: { status: string }) {
  const key: PoolStatus =
    status in STYLES ? (status as PoolStatus) : "DRAFT";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STYLES[key]}`}
    >
      {POOL_STATUS_LABELS[key]}
    </span>
  );
}
