import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const UPLOAD_ROOT = path.join(process.cwd(), "uploads");

export type UploadMime = "image/jpeg" | "image/png" | "application/pdf";

const EXTENSIONS: Record<UploadMime, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "application/pdf": "pdf",
};

function detectMime(buffer: Buffer): UploadMime | null {
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return "image/jpeg";
  }

  const pngSignature = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  ]);
  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(pngSignature)
  ) {
    return "image/png";
  }

  if (
    buffer.length >= 4 &&
    buffer.subarray(0, 4).toString("latin1") === "%PDF"
  ) {
    return "application/pdf";
  }

  return null;
}

export async function saveUpload(
  file: File,
  folder: string,
  options: { maxBytes: number; allowed: UploadMime[] },
): Promise<{ path: string; mime: UploadMime; size: number }> {
  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Selecione um arquivo.");
  }

  if (file.size > options.maxBytes) {
    throw new Error(
      `Arquivo muito grande (máximo ${Math.round(options.maxBytes / (1024 * 1024))} MB).`,
    );
  }

  if (folder.includes("..") || path.isAbsolute(folder)) {
    throw new Error("Pasta de destino inválida.");
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const mime = detectMime(bytes);

  if (!mime || !options.allowed.includes(mime)) {
    throw new Error("Formato não permitido. Use JPG, PNG ou PDF.");
  }

  const directory = path.join(UPLOAD_ROOT, folder);
  await mkdir(directory, { recursive: true });

  const filename = `${randomUUID()}.${EXTENSIONS[mime]}`;
  await writeFile(path.join(directory, filename), bytes);

  return {
    path: `${folder}/${filename}`,
    mime,
    size: bytes.length,
  };
}

export async function readUpload(
  relativePath: string,
): Promise<{ buffer: Buffer; mime: UploadMime }> {
  const root = path.resolve(UPLOAD_ROOT);
  const resolved = path.resolve(UPLOAD_ROOT, relativePath);

  if (resolved !== root && !resolved.startsWith(root + path.sep)) {
    throw new Error("Caminho inválido.");
  }

  const buffer = await readFile(resolved);
  const mime = detectMime(buffer);

  if (!mime) {
    throw new Error("Arquivo inválido.");
  }

  return { buffer, mime };
}
