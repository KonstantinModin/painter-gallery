import { readFile } from "fs/promises";
import path from "path";
import { UPLOADS_DIR } from "@/lib/local-storage";
import { isLocalStorage } from "@/lib/storage";

/**
 * Serves photos saved by the local-disk storage used in `npm run dev`
 * (see lib/local-storage.ts). In production photos live in Cloud Storage,
 * so this route doesn't exist there.
 */

const TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
};

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  if (!isLocalStorage()) return new Response("Not found", { status: 404 });

  // basename() blocks "../" tricks; only known image extensions are served.
  const name = path.basename((await params).name);
  const type = TYPES[path.extname(name).toLowerCase()];
  if (!type) return new Response("Not found", { status: 404 });

  try {
    const body = await readFile(path.join(UPLOADS_DIR, name));
    return new Response(body, { headers: { "Content-Type": type, "Cache-Control": "no-store" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
