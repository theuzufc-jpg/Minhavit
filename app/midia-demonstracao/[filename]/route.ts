import { readFile } from "node:fs/promises";
import path from "node:path";
import INDEX from "@/lib/midiaEstudio.json";

const assets = INDEX as Record<string, (number | string)[]>;
let images: Promise<Buffer> | undefined;

export async function GET(_request: Request, { params }: { params: Promise<{ filename: string }> }) {
  const { filename } = await params;
  if (!Object.hasOwn(assets, filename)) return new Response(null, { status: 404 });
  const [offset, size, mime] = assets[filename];
  if (typeof offset !== "number" || typeof size !== "number" || typeof mime !== "string") return new Response(null, { status: 404 });
  const bytes = await (images ??= readFile(path.join(process.cwd(), "lib", "midiaEstudio.bin")));
  return new Response(Uint8Array.from(bytes.subarray(offset, offset + size)), { headers: {
    "Content-Type": mime, "Content-Length": String(size), "X-Content-Type-Options": "nosniff",
    "Cache-Control": "public, max-age=31536000, immutable",
  } });
}
