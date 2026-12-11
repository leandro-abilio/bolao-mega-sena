import {
  ENTRY_STATUS_LABELS,
  type EntryStatus,
} from "@/lib/constants";

const STYLES: Record<EntryStatus, string> = {
  PENDING_PAYMENT:
    "border-zinc-300 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  RECEIPT_SUBMITTED:
    "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300",
  CONFIRMED:
    "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300",
  REJECTED:
    "border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300",
  CANCELLED:
    "border-zinc-300 bg-zinc-100 text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400",
};

export function EntryStatusBadge({ status }: { status: string }) {
  const key: EntryStatus =
    status in STYLES ? (status as EntryStatus) : "PENDING_PAYMENT";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STYLES[key]}`}
    >
      {ENTRY_STATUS_LABELS[key]}
    </span>
  );
}
