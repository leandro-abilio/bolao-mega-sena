import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata = {
  title: "Painel do admin · Bolão da Mega Sena",
};

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-50 px-6 py-16 dark:bg-zinc-950">
      <div className="w-full max-w-sm">
        <Link
          href="/"
          className="text-sm text-zinc-500 transition hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          ← Voltar ao site
        </Link>

        <div className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
            Painel do admin
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Entre para configurar o bolão e conferir pagamentos.
          </p>

          <LoginForm />

          {process.env.NODE_ENV !== "production" ? (
            <p className="mt-6 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
              Ambiente de desenvolvimento:{" "}
              <code className="font-mono">admin@bolao.local</code> /{" "}
              <code className="font-mono">admin123</code>
            </p>
          ) : null}
        </div>
      </div>
    </main>
  );
}
