"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkPassword, endSession, isAdmin, startSession } from "@/lib/auth";
import { createPainting, deletePainting, saveImage } from "@/lib/storage";

export type FormState = { error?: string; ok?: string };

export async function login(_: FormState, form: FormData): Promise<FormState> {
  if (!process.env.ADMIN_PASSWORD) return { error: "ADMIN_PASSWORD is not configured on the server." };
  if (!checkPassword(String(form.get("password") ?? ""))) return { error: "Wrong password." };
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin");
}

export async function uploadPainting(_: FormState, form: FormData): Promise<FormState> {
  if (!(await isAdmin())) return { error: "Please log in again." };

  const title = String(form.get("title") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();
  const priceRaw = String(form.get("price") ?? "").trim();
  const files = form.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);

  if (!title) return { error: "Title is required." };
  if (files.length === 0) return { error: "Add at least one photo." };
  const price = priceRaw === "" ? null : Number(priceRaw);
  if (price !== null && (!Number.isFinite(price) || price < 0)) return { error: "Price must be a number." };

  try {
    const images = [];
    for (const f of files) images.push(await saveImage(f)); // keeps the painter's photo order
    const yearRaw = String(form.get("year") ?? "").trim();
    await createPainting(
      {
        title,
        description,
        price,
        currency: String(form.get("currency") ?? "EUR"),
        medium: String(form.get("medium") ?? "").trim() || undefined,
        size: String(form.get("size") ?? "").trim() || undefined,
        year: yearRaw ? Number(yearRaw) : undefined,
        sold: form.get("sold") === "on",
      },
      images,
    );
  } catch (e) {
    return { error: (e as Error).message };
  }

  // Tell Next.js the gallery changed → visitors get the new painting immediately.
  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: `“${title}” is live on the site.` };
}

export async function removePainting(form: FormData) {
  if (!(await isAdmin())) return;
  const id = String(form.get("id"));
  await deletePainting(id);
  revalidatePath("/");
  revalidatePath(`/paintings/${id}`);
  revalidatePath("/admin");
}
