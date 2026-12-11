import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { CopyButton } from "@/components/copy-button";
import { EntryStatusBadge } from "@/components/entry-status-badge";
import { formatBRL } from "@/lib/money";
import { prisma } from "@/server/db";
import { ReceiptForm } from "./receipt-form";

export const metadata = {
  title: "Minha inscrição · Bolão da Mega Sena",
  robots: { index: false, follow: false },
};

export default function EntryPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <main className="flex flex-1 justify-center bg-zinc-50 px-6 py-12 dark:bg-zinc-950">
      <div className="w-full max-w-2xl">
        <Link
          href="/"
          className="text-sm text-zinc-500 transition hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          ← Voltar ao site
        </Link>

        <Suspense
          fallback={
            <p className="mt-6 text-sm text-zinc-500">Carregando inscrição…</p>
          }
        >
          <EntryContent params={params} />
        </Suspense>
      </div>
    </main>
  );
}

async function EntryContent({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  await connection();

  const entry = await prisma.entry.findUnique({
    where: { accessToken: token },
    include: {
      numbers: true,
      pool: true,
      receipts: { orderBy: { uploadedAt: "desc" } },
    },
  });

  if (!entry) {
    notFound();
  }

  const numbers = [...entry.numbers].sort((a, b) => a.number - b.number);
  const amountCents = entry.pool.sharePriceCents * entry.shares;
  const pixQrUrl = entry.pool.pixQrCodePath
    ? `/api/pix-qr?v=${entry.pool.updatedAt.getTime()}`
    : null;
  const canUpload =
    entry.status === "PENDING_PAYMENT" || entry.status === "REJECTED";

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            Inscrição registrada
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {entry.fullName}
          </p>
        </div>
        <EntryStatusBadge status={entry.status} />
      </div>

      <section className="mt-6 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {entry.pool.title}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {numbers.map(({ number }) => (
            <span
              key={number}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-xs font-semibold text-white dark:bg-emerald-500 dark:text-emerald-950"
            >
              {String(number).padStart(2, "0")}
            </span>
          ))}
        </div>
      </section>

      <section className="mt-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
          Pagamento via PIX
        </h2>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">
          Valor da sua cota:{" "}
          <strong className="font-semibold text-zinc-900 dark:text-zinc-50">
            {formatBRL(amountCents)}
          </strong>
        </p>

        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
          {pixQrUrl ? (
            <Image
              src={pixQrUrl}
              alt="QR Code PIX do bolão"
              width={160}
              height={160}
              unoptimized
              className="rounded-xl border border-zinc-200 bg-white p-2 dark:border-zinc-700"
            />
          ) : (
            <div className="flex h-40 w-40 shrink-0 items-center justify-center rounded-xl border border-dashed border-zinc-300 p-4 text-center text-xs text-zinc-500 dark:border-zinc-700">
              QR Code ainda não cadastrado pelo organizador
            </div>
          )}

          <div className="min-w-0 flex-1">
            {entry.pool.pixKey ? (
              <div>
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  Chave PIX
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <code className="min-w-0 truncate rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    {entry.pool.pixKey}
                  </code>
                  <CopyButton value={entry.pool.pixKey} />
                </div>
              </div>
            ) : null}

            {entry.pool.pixCopyPaste ? (
              <div className="mt-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    PIX copia-e-cola
                  </p>
                  <CopyButton value={entry.pool.pixCopyPaste} />
                </div>
                <pre className="mt-1 max-h-24 overflow-auto rounded-lg bg-zinc-100 p-2 text-[10px] leading-4 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                  {entry.pool.pixCopyPaste}
                </pre>
              </div>
            ) : null}

            {!entry.pool.pixKey && !entry.pool.pixCopyPaste ? (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                O organizador ainda não cadastrou a chave PIX.
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="mt-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
          Comprovante
        </h2>

        {entry.status === "CONFIRMED" ? (
          <p className="mt-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            Pagamento confirmado. Boa sorte!
          </p>
        ) : null}

        {entry.status === "RECEIPT_SUBMITTED" ? (
          <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-300">
            Comprovante em análise pelo organizador.
          </p>
        ) : null}

        {entry.status === "REJECTED" ? (
          <div className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
            Comprovante rejeitado
            {entry.rejectionReason ? `: ${entry.rejectionReason}` : "."}
          </div>
        ) : null}

        {canUpload ? <ReceiptForm token={token} /> : null}

        {entry.receipts.length > 0 ? (
          <div className="mt-5">
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Envios
            </p>
            <ul className="mt-2 flex flex-col gap-1 text-xs text-zinc-500 dark:text-zinc-400">
              {entry.receipts.map((receipt) => (
                <li key={receipt.id}>
                  {receipt.uploadedAt.toLocaleString("pt-BR")} ·{" "}
                  {Math.max(1, Math.round(receipt.sizeBytes / 1024))} KB
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>

      <p className="mt-4 text-xs text-zinc-400 dark:text-zinc-500">
        Link privado. Não compartilhe.
      </p>
    </>
  );
}
