import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { formatBRL } from "@/lib/money";
import { getCurrentPool } from "@/server/pool";
import { InscriptionForm } from "./inscription-form";

export const metadata = {
  title: "Inscrição · Bolão da Mega Sena",
};

export default function InscricaoPage() {
  return (
    <main className="flex flex-1 justify-center bg-zinc-50 px-6 py-12 dark:bg-zinc-950">
      <div className="w-full max-w-3xl">
        <Link
          href="/"
          className="text-sm text-zinc-500 transition hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          ← Voltar ao site
        </Link>

        <Suspense
          fallback={
            <p className="mt-6 text-sm text-zinc-500">Carregando bolão…</p>
          }
        >
          <InscricaoContent />
        </Suspense>
      </div>
    </main>
  );
}

async function InscricaoContent() {
  await connection();
  const pool = await getCurrentPool();

  if (!pool) {
    return (
      <EmptyState
        title="Nenhum bolão ativo"
        description="O organizador ainda não criou o bolão."
      />
    );
  }

  const isOpen =
    pool.status === "OPEN" &&
    (!pool.drawDate || pool.drawDate > new Date());

  return (
    <>
      <header className="mt-6">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          {pool.title}
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Cota de {formatBRL(pool.sharePriceCents)}
          {pool.contestNumber ? ` · Concurso ${pool.contestNumber}` : ""}
          {pool.drawDate
            ? ` · Sorteio em ${pool.drawDate.toLocaleDateString("pt-BR")}`
            : ""}
        </p>
      </header>

      {pool.rules ? (
        <div className="mt-6 whitespace-pre-line rounded-2xl border border-zinc-200 bg-white p-5 text-sm leading-6 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          {pool.rules}
        </div>
      ) : null}

      {isOpen ? (
        <InscriptionForm
          minNumbers={pool.minNumbers}
          maxNumbers={pool.maxNumbers}
        />
      ) : (
        <EmptyState
          title="Inscrições encerradas"
          description="Fale com o organizador do bolão para mais informações."
        />
      )}
    </>
  );
}

function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mt-8 rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
        {title}
      </h2>
      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
        {description}
      </p>
    </div>
  );
}
