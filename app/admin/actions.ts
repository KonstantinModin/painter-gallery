"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkPassword, endSession, isAdmin, startSession } from "@/lib/auth";
import { createPainting, deletePainting, getPainting, saveImage, updatePainting } from "@/lib/storage";
import type { NewPainting } from "@/lib/types";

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

type Parsed = { error: string } | { data: NewPainting; files: File[]; order: string[] };

/** Validates the painting form (shared by "add" and "edit"). */
function parseForm(form: FormData): Parsed {
  const title = String(form.get("title") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();
  const priceRaw = String(form.get("price") ?? "").trim();
  const files = form.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);

  let order: string[];
  try {
    order = JSON.parse(String(form.get("order") ?? "[]"));
    if (!Array.isArray(order) || !order.every((t) => typeof t === "string")) throw new Error();
  } catch {
    return { error: "Photo order is invalid. Reload the page and try again." };
  }

  const height = Number(form.get("height"));
  const width = Number(form.get("width"));
  if (order.length === 0) return { error: "Add at least one photo." };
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

  return {
    files,
    order,
    data: {
      title,
      description,
      price,
      currency: String(form.get("currency") ?? "EUR"),
      medium,
      size,
      year,
      sold: form.get("sold") === "on",
    },
  };
}

/**
 * Builds the final photo list in the painter's order. The form sends `order`:
 * "u:<url>" keeps a photo the painting already has, "n:<i>" is the i-th newly
 * attached file. Only URLs the painting already owns are accepted.
 */
async function resolveImages(order: string[], files: File[], owned: string[]): Promise<string[]> {
  const images: string[] = [];
  for (const token of order) {
    if (token.startsWith("u:")) {
      const url = token.slice(2);
      if (!owned.includes(url)) throw new Error("Unknown photo in the list. Reload the page and try again.");
      images.push(url);
    } else if (token.startsWith("n:")) {
      const file = files[Number(token.slice(2))];
      if (!file) throw new Error("A new photo is missing. Please add it again.");
      images.push(await saveImage(file));
    } else {
      throw new Error("Photo order is invalid. Reload the page and try again.");
    }
  }
  return images;
}

export async function uploadPainting(_: FormState, form: FormData): Promise<FormState> {
  if (!(await isAdmin())) return { error: "Please log in again." };
  const parsed = parseForm(form);
  if ("error" in parsed) return parsed;

  try {
    const images = await resolveImages(parsed.order, parsed.files, []);
    await createPainting(parsed.data, images);
  } catch (e) {
    return { error: (e as Error).message };
  }

  // Tell Next.js the gallery changed → visitors get the new painting immediately.
  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: `“${parsed.data.title}” is live on the site.` };
}

export async function editPainting(_: FormState, form: FormData): Promise<FormState> {
  if (!(await isAdmin())) return { error: "Please log in again." };
  const id = String(form.get("id") ?? "");
  const current = await getPainting(id);
  if (!current) return { error: "This painting no longer exists." };
  const parsed = parseForm(form);
  if ("error" in parsed) return parsed;

  try {
    const images = await resolveImages(parsed.order, parsed.files, current.images);
    await updatePainting(id, parsed.data, images);
  } catch (e) {
    return { error: (e as Error).message };
  }

  revalidatePath("/");
  revalidatePath(`/paintings/${id}`);
  revalidatePath("/admin");
  redirect(`/paintings/${id}`);
}

export async function removePainting(form: FormData) {
  if (!(await isAdmin())) return;
  const id = String(form.get("id"));
  await deletePainting(id);
  revalidatePath("/");
  revalidatePath(`/paintings/${id}`);
  revalidatePath("/admin");
}
