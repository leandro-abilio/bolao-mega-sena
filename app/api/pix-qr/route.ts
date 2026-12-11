import { connection } from "next/server";
import { getCurrentPool } from "@/server/pool";
import { readUpload } from "@/server/storage";

export async function GET() {
  await connection();

  const pool = await getCurrentPool();

  if (!pool?.pixQrCodePath) {
    return new Response("QR Code PIX não configurado.", { status: 404 });
  }

  try {
    const { buffer, mime } = await readUpload(pool.pixQrCodePath);

    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type": mime,
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return new Response("QR Code indisponível.", { status: 404 });
  }
}
