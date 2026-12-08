import "server-only";
import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "crypto";

/**
 * Minimal single-user auth for the painter: one password in ADMIN_PASSWORD,
 * a signed httpOnly cookie after login. Good enough for one artist; swap for
 * Auth.js / Clerk / Supabase Auth if you ever need multiple accounts.
 */

const COOKIE = "painter_session";

function secret() {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) throw new Error("ADMIN_PASSWORD is not set. Add it to .env.local");
  return pw;
}

function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("hex");
}

export function checkPassword(input: string): boolean {
  const a = Buffer.from(sign(input));
  const b = Buffer.from(sign(secret()));
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function startSession() {
  const jar = await cookies();
  jar.set(COOKIE, sign("admin"), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  if (!process.env.ADMIN_PASSWORD) return false;
  const token = (await cookies()).get(COOKIE)?.value;
  return token === sign("admin");
}
