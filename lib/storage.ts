import "server-only";
import { randomUUID } from "crypto";
import { bucket, firestore } from "./firebase";
import * as local from "./local-storage";
import type { NewPainting, Painting } from "./types";

/**
 * Storage layer on Firebase.
 *
 *   Firestore, collection "paintings"  → the catalog (one document per painting)
 *   Cloud Storage, folder "paintings/" → the photos
 *
 * Photos get a download token, so their URLs are public and permanent without
 * any bucket permission changes. The rest of the app only calls the functions
 * exported here.
 *
 * Local development: `npm run dev` without FIREBASE_SERVICE_ACCOUNT in
 * .env.local uses plain files in data/ instead (lib/local-storage.ts), so it
 * works out of the box and can never touch the live site's data. Set
 * FIREBASE_SERVICE_ACCOUNT to develop against real Firebase. Production
 * always uses Firebase.
 */

/** True only for `next dev` without a Firebase key. */
export function isLocalStorage(): boolean {
  return process.env.NODE_ENV === "development" && !process.env.FIREBASE_SERVICE_ACCOUNT;
}

const COLLECTION = "paintings";

const ALLOWED = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
  ["image/avif", ".avif"],
]);

/** Newest first. */
export async function listPaintings(): Promise<Painting[]> {
  if (isLocalStorage()) return local.listPaintings();
  const snap = await firestore().collection(COLLECTION).orderBy("createdAt", "desc").get();
  return snap.docs.map((d) => d.data() as Painting);
}

export async function getPainting(id: string): Promise<Painting | undefined> {
  if (isLocalStorage()) return local.getPainting(id);
  const snap = await firestore().collection(COLLECTION).doc(id).get();
  return snap.exists ? (snap.data() as Painting) : undefined;
}

/** Uploads one photo and returns its public URL. */
export async function saveImage(file: File): Promise<string> {
  if (isLocalStorage()) return local.saveImage(file);
  const ext = ALLOWED.get(file.type);
  if (!ext) throw new Error(`Unsupported image type: ${file.type || "unknown"}`);

  const b = bucket();
  const name = `paintings/${randomUUID()}${ext}`;
  const token = randomUUID();
  await b.file(name).save(Buffer.from(await file.arrayBuffer()), {
    contentType: file.type,
    resumable: false,
    metadata: {
      // File names are random UUIDs and never reused, so cache forever.
      cacheControl: "public, max-age=31536000, immutable",
      metadata: { firebaseStorageDownloadTokens: token },
    },
  });
  return `https://firebasestorage.googleapis.com/v0/b/${b.name}/o/${encodeURIComponent(name)}?alt=media&token=${token}`;
}

/** Object path inside the bucket ("paintings/xyz.jpg") from a URL made by saveImage. */
function objectName(url: string): string | undefined {
  const m = url.match(/\/o\/([^?]+)/);
  return m ? decodeURIComponent(m[1]) : undefined;
}

export async function createPainting(data: NewPainting, images: string[]): Promise<Painting> {
  if (isLocalStorage()) return local.createPainting(data, images);
  const painting: Painting = {
    ...data,
    id: randomUUID().slice(0, 8),
    images,
    createdAt: new Date().toISOString(),
  };
  await firestore().collection(COLLECTION).doc(painting.id).set(painting);
  return painting;
}

export async function deletePainting(id: string): Promise<void> {
  if (isLocalStorage()) return local.deletePainting(id);
  const target = await getPainting(id);
  if (!target) return;
  await firestore().collection(COLLECTION).doc(id).delete();
  const b = bucket();
  await Promise.all(
    target.images
      .map(objectName)
      .filter((n): n is string => !!n)
      .map((n) => b.file(n).delete({ ignoreNotFound: true })),
  );
}

/**
 * Replaces a painting's fields and photo list (in the given order). Photos that
 * are no longer in the list are deleted from Cloud Storage. Returns undefined
 * if the painting doesn't exist.
 */
export async function updatePainting(id: string, data: NewPainting, images: string[]): Promise<Painting | undefined> {
  if (isLocalStorage()) return local.updatePainting(id, data, images);
  const old = await getPainting(id);
  if (!old) return undefined;
  const updated: Painting = { ...data, id, images, createdAt: old.createdAt };
  await firestore().collection(COLLECTION).doc(id).set(updated);
  const b = bucket();
  await Promise.all(
    old.images
      .filter((u) => !images.includes(u))
      .map(objectName)
      .filter((n): n is string => !!n)
      .map((n) => b.file(n).delete({ ignoreNotFound: true })),
  );
  return updated;
}
