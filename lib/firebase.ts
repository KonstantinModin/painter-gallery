import "server-only";
import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";
import { STORAGE_BUCKET } from "./constants";

/**
 * Firebase Admin setup (server only).
 *
 * - On Firebase App Hosting credentials and project config are injected
 *   automatically, nothing to set.
 * - Locally, put the service-account JSON on ONE line in .env.local:
 *     FIREBASE_SERVICE_ACCOUNT={"type":"service_account",...}
 */

function app(): App {
  const existing = getApps()[0];
  if (existing) return existing;

  const bucket = STORAGE_BUCKET;
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  return initializeApp({
    ...(raw ? { credential: cert(JSON.parse(raw)) } : {}),
    ...(bucket ? { storageBucket: bucket } : {}),
  });
}

let db: Firestore | undefined;
export function firestore(): Firestore {
  if (!db) {
    db = getFirestore(app());
    db.settings({ ignoreUndefinedProperties: true }); // optional painting fields may be undefined
  }
  return db;
}

export function bucket() {
  return getStorage(app()).bucket();
}
