import "server-only";
import { randomUUID } from "crypto";
import { mkdir, readFile, rename, unlink, writeFile } from "fs/promises";
import path from "path";
import type { NewPainting, Painting } from "./types";

/**
 * Local-disk storage for `npm run dev` when no Firebase key is configured.
 * Same functions as the Firebase adapter in storage.ts, so the app doesn't care.
 *
 *   data/paintings.json  → the catalog
 *   data/uploads/        → the photos, served at /uploads/<name> (app/uploads/[name]/route.ts)
 *
 * `data/` is git-ignored. Never used in production (see storage.ts).
 */

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "paintings.json");
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

const ALLOWED = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
  ["image/avif", ".avif"],
]);

async function readAll(): Promise<Painting[]> {
  try {
    return JSON.parse(await readFile(DB_FILE, "utf8")) as Painting[];
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw e;
  }
}

async function writeAll(items: Painting[]): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  const tmp = `${DB_FILE}.${randomUUID()}.tmp`;
  await writeFile(tmp, JSON.stringify(items, null, 2));
  await rename(tmp, DB_FILE); // atomic, so a crash can't leave half a file
}

/** Newest first. */
export async function listPaintings(): Promise<Painting[]> {
  const items = await readAll();
  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getPainting(id: string): Promise<Painting | undefined> {
  return (await readAll()).find((p) => p.id === id);
}

/** Saves one photo and returns the URL it is served from. */
export async function saveImage(file: File): Promise<string> {
  const ext = ALLOWED.get(file.type);
  if (!ext) throw new Error(`Unsupported image type: ${file.type || "unknown"}`);

  const name = `${randomUUID()}${ext}`;
  await mkdir(UPLOADS_DIR, { recursive: true });
  await writeFile(path.join(UPLOADS_DIR, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}

export async function createPainting(data: NewPainting, images: string[]): Promise<Painting> {
  const painting: Painting = {
    ...data,
    id: randomUUID().slice(0, 8),
    images,
    createdAt: new Date().toISOString(),
  };
  await writeAll([...(await readAll()), painting]);
  return painting;
}

export async function deletePainting(id: string): Promise<void> {
  const items = await readAll();
  const target = items.find((p) => p.id === id);
  if (!target) return;
  await writeAll(items.filter((p) => p.id !== id));
  await Promise.all(
    target.images
      .filter((u) => u.startsWith("/uploads/"))
      // basename() keeps a tampered catalog entry from reaching outside the folder
      .map((u) => unlink(path.join(UPLOADS_DIR, path.basename(u))).catch(() => {})),
  );
}

/** Replaces a painting's fields and photos; photos dropped from the list are deleted from disk. */
export async function updatePainting(id: string, data: NewPainting, images: string[]): Promise<Painting | undefined> {
  const items = await readAll();
  const old = items.find((p) => p.id === id);
  if (!old) return undefined;
  const updated: Painting = { ...data, id, images, createdAt: old.createdAt };
  await writeAll(items.map((p) => (p.id === id ? updated : p)));
  await Promise.all(
    old.images
      .filter((u) => !images.includes(u) && u.startsWith("/uploads/"))
      .map((u) => unlink(path.join(UPLOADS_DIR, path.basename(u))).catch(() => {})),
  );
  return updated;
}
