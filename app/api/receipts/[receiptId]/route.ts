import { getAdminSession } from "@/server/auth";
import { prisma } from "@/server/db";
import { readUpload } from "@/server/storage";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ receiptId: string }> },
) {
  const admin = await getAdminSession();
  if (!admin) {
    return new Response("Não autorizado.", { status: 401 });
  }

  const { receiptId } = await params;

  const receipt = await prisma.receipt.findUnique({
    where: { id: receiptId },
  });

  if (!receipt) {
    return new Response("Comprovante não encontrado.", { status: 404 });
  }

  try {
    const { buffer, mime } = await readUpload(receipt.filePath);

    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type": mime,
        "Content-Disposition": `inline; filename="comprovante-${receipt.id}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return new Response("Arquivo indisponível.", { status: 404 });
  }
}
