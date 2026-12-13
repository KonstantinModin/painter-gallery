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

  const height = Number(form.get("height"));
  const width = Number(form.get("width"));
  if (files.length === 0) return { error: "Add at least one photo." };
  if (!title) return { error: "Title is required." };
  if (!description) return { error: "Description is required." };
  if (!(height > 0)) return { error: "Height is required." };
  if (!(width > 0)) return { error: "Width is required." };
  const medium = String(form.get("medium") ?? "").trim();
  if (!medium) return { error: "Medium is required." };
  const year = Number(form.get("year"));
  if (!Number.isInteger(year) || year < 1900 || year > 2100) return { error: "Year must be between 1900 and 2100." };
  const size = `${height} × ${width} cm`; // stored as a readable string, e.g. "60 × 80 cm"
  const price = priceRaw === "" ? null : Number(priceRaw);
  if (price !== null && (!Number.isFinite(price) || price < 0)) return { error: "Price must be a number." };

  try {
    const images = [];
    for (const f of files) images.push(await saveImage(f)); // keeps the painter's photo order
    await createPainting(
      {
        title,
        description,
        price,
        currency: String(form.get("currency") ?? "EUR"),
        medium,
        size,
        year,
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
