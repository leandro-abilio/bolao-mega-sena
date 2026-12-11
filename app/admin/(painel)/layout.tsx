import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { logoutAction } from "@/server/actions/auth";
import { requireAdmin } from "@/server/auth";

export const instant = false;

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AdminFallback />}>
      <AdminChrome>{children}</AdminChrome>
    </Suspense>
  );
}

function AdminFallback() {
  return (
    <div className="flex flex-1 items-center justify-center p-10 text-sm text-zinc-500">
      Carregando painel…
    </div>
  );
}

async function AdminChrome({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-zinc-950">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-6 py-3">
          <Link
            href="/admin"
            className="text-sm font-semibold text-zinc-900 dark:text-zinc-50"
          >
            Bolão da Mega{" "}
            <span className="text-emerald-600 dark:text-emerald-400">
              · admin
            </span>
          </Link>

          <nav className="flex items-center gap-1 text-sm">
            <Link
              href="/admin"
              className="rounded-lg px-3 py-2 text-zinc-600 transition hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              Visão geral
            </Link>
            <Link
              href="/admin/bolao"
              className="rounded-lg px-3 py-2 text-zinc-600 transition hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              Bolão
            </Link>
            <Link
              href="/admin/dezenas"
              className="rounded-lg px-3 py-2 text-zinc-600 transition hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              Dezenas
            </Link>
            <Link
              href="/admin/participantes"
              className="rounded-lg px-3 py-2 text-zinc-600 transition hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              Participantes
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="rounded-lg px-3 py-2 text-zinc-600 transition hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
              >
                Sair
              </button>
            </form>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-8">
        {children}
      </main>

      <footer className="border-t border-zinc-200 px-6 py-3 text-center text-xs text-zinc-500 dark:border-zinc-800">
        Sessão de {admin.name} · {admin.email}
      </footer>
    </div>
  );
}
