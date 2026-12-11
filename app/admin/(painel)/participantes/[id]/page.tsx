import Link from "next/link";
import { notFound } from "next/navigation";
import { EntryStatusBadge } from "@/components/entry-status-badge";
import { Button } from "@/components/ui/button";
import { formatBRL } from "@/lib/money";
import { reviewEntryAction } from "@/server/actions/reviews";
import { requireAdmin } from "@/server/auth";
import { prisma } from "@/server/db";

export const metadata = {
  title: "Participante · Admin",
};

export const instant = false;

export default async function ParticipantPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;

  const entry = await prisma.entry.findUnique({
    where: { id },
    include: {
      numbers: true,
      pool: true,
      receipts: { orderBy: { uploadedAt: "desc" } },
      reviewedBy: { select: { name: true } },
    },
  });

  if (!entry) {
    notFound();
  }

  const numbers = [...entry.numbers].sort((a, b) => a.number - b.number);
  const canReview =
    entry.status !== "CONFIRMED" && entry.status !== "CANCELLED";

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/admin/participantes"
        className="text-sm text-zinc-500 transition hover:text-zinc-900 dark:hover:text-zinc-100"
      >
        ← Participantes
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            {entry.fullName}
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {entry.pool.title} · cota de{" "}
            {formatBRL(entry.pool.sharePriceCents * entry.shares)}
          </p>
        </div>
        <EntryStatusBadge status={entry.status} />
      </div>

      <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase tracking-wide text-zinc-500">
              Contato
            </dt>
            <dd className="mt-0.5 text-zinc-700 dark:text-zinc-300">
              {entry.contact || "não informado"}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-zinc-500">
              Inscrição
            </dt>
            <dd className="mt-0.5 text-zinc-700 dark:text-zinc-300">
              {entry.createdAt.toLocaleString("pt-BR")}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-zinc-500">
              Consentimento LGPD
            </dt>
            <dd className="mt-0.5 text-zinc-700 dark:text-zinc-300">
              {entry.consentAt
                ? entry.consentAt.toLocaleString("pt-BR")
                : "não registrado"}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-zinc-500">
              Revisão
            </dt>
            <dd className="mt-0.5 text-zinc-700 dark:text-zinc-300">
              {entry.reviewedAt
                ? `${entry.reviewedAt.toLocaleString("pt-BR")}${
                    entry.reviewedBy ? ` por ${entry.reviewedBy.name}` : ""
                  }`
                : "pendente"}
            </dd>
          </div>
        </dl>

        <div className="mt-5">
          <p className="text-xs uppercase tracking-wide text-zinc-500">
            Dezenas
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {numbers.map(({ number }) => (
              <span
                key={number}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-xs font-semibold text-white dark:bg-emerald-500 dark:text-emerald-950"
              >
                {String(number).padStart(2, "0")}
              </span>
            ))}
          </div>
        </div>

        {entry.rejectionReason ? (
          <p className="mt-5 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
            Motivo da rejeição: {entry.rejectionReason}
          </p>
        ) : null}
      </section>

      <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
          Comprovantes
        </h2>

        {entry.receipts.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
            Nenhum comprovante enviado ainda.
          </p>
        ) : (
          <ul className="mt-3 flex flex-col gap-4">
            {entry.receipts.map((receipt) => (
              <li
                key={receipt.id}
                className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm text-zinc-700 dark:text-zinc-300">
                    {receipt.uploadedAt.toLocaleString("pt-BR")}
                  </p>
                  <a
                    href={`/api/receipts/${receipt.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-medium text-emerald-700 underline underline-offset-4 dark:text-emerald-400"
                  >
                    Abrir em nova aba
                  </a>
                </div>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  {receipt.mimeType} ·{" "}
                  {Math.max(1, Math.round(receipt.sizeBytes / 1024))} KB
                </p>

                {receipt.mimeType.startsWith("image/") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={`/api/receipts/${receipt.id}`}
                    alt="Prévia do comprovante"
                    className="mt-3 max-h-80 rounded-lg border border-zinc-200 object-contain dark:border-zinc-700"
                  />
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      {canReview ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <form
            action={reviewEntryAction}
            className="flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 dark:border-emerald-900 dark:bg-emerald-950/30"
          >
            <input type="hidden" name="entryId" value={entry.id} />
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
              Confirmar pagamento
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Use quando o comprovante estiver correto e o valor tiver caído.
            </p>
            <Button
              type="submit"
              name="decision"
              value="APPROVE"
              className="self-start"
            >
              Confirmar pagamento
            </Button>
          </form>

          <form
            action={reviewEntryAction}
            className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50/50 p-5 dark:border-red-900 dark:bg-red-950/30"
          >
            <input type="hidden" name="entryId" value={entry.id} />
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
              Rejeitar comprovante
            </h2>
            <textarea
              name="reason"
              required
              minLength={3}
              maxLength={500}
              placeholder="Motivo (ex.: valor divergente, comprovante ilegível...)"
              className="min-h-20 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
            <Button
              type="submit"
              name="decision"
              value="REJECT"
              variant="danger"
              className="self-start"
            >
              Rejeitar comprovante
            </Button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
