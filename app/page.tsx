import Link from "next/link";

const HIGHLIGHTED = new Set([4, 13, 22, 33, 41, 48, 58]);
const NUMBERS = Array.from({ length: 60 }, (_, index) => index + 1);

const FEATURES = [
  {
    title: "Escolha das dezenas",
    description:
      "Cada participante se identifica e marca suas dezenas preferidas em uma grade de 1 a 60.",
  },
  {
    title: "PIX e comprovante",
    description:
      "O participante paga pelo QR Code do admin e envia o comprovante direto pela página.",
  },
  {
    title: "Painel do admin",
    description:
      "Veja as dezenas mais escolhidas, confira os comprovantes e confirme cada pagamento.",
  },
];

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-50 px-6 py-16 dark:bg-zinc-950">
      <div className="w-full max-w-3xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
          Bolão da Mega Sena
        </span>

        <h1 className="mt-6 text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl dark:text-zinc-50">
          Seu bolão organizado,{" "}
          <span className="text-emerald-600 dark:text-emerald-400">
            do convite ao comprovante.
          </span>
        </h1>

        <p className="mt-4 max-w-2xl text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          Chega de planilha e comprovante perdido no WhatsApp. Inscrição online,
          escolha das dezenas, pagamento via PIX e conferência manual em um só
          lugar.
        </p>

        <div
          aria-hidden
          className="mt-10 grid grid-cols-10 gap-1.5 sm:gap-2"
        >
          {NUMBERS.map((number) => (
            <span
              key={number}
              className={
                HIGHLIGHTED.has(number)
                  ? "flex aspect-square items-center justify-center rounded-full bg-emerald-600 text-[10px] font-semibold text-white sm:text-xs dark:bg-emerald-500 dark:text-emerald-950"
                  : "flex aspect-square items-center justify-center rounded-full border border-zinc-200 bg-white text-[10px] text-zinc-500 sm:text-xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
              }
            >
              {String(number).padStart(2, "0")}
            </span>
          ))}
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                {feature.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <Link
            href="/inscricao"
            className="inline-flex h-11 items-center rounded-full bg-emerald-600 px-5 text-sm font-medium text-white transition hover:bg-emerald-700 dark:bg-emerald-500 dark:text-emerald-950 dark:hover:bg-emerald-400"
          >
            Participar do bolão →
          </Link>
          <Link
            href="/admin"
            className="inline-flex h-11 items-center rounded-full border border-zinc-300 bg-white px-5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Área do admin
          </Link>
        </div>
      </div>
    </main>
  );
}
