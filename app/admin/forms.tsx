"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import { editPainting, login, uploadPainting, type FormState } from "./actions";
import type { Painting } from "@/lib/types";

export function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(login, {});
  return (
    <form action={action} className="form">
      <label>
        Password
        <input type="password" name="password" autoComplete="current-password" required autoFocus />
      </label>
      {state.error && <p className="msg error">{state.error}</p>}
      <button className="cta" disabled={pending}>
        {pending ? "Checking…" : "Log in"}
      </button>
    </form>
  );
}

const MIN_YEAR = 1900;
const MAX_YEAR = 2100;
const isPositive = (value: FormDataEntryValue | null) => Number(value) > 0;

type FieldErrors = Partial<Record<"images" | "title" | "description" | "height" | "width" | "medium" | "year", string>>;
const FIELD_ORDER = ["images", "title", "description", "height", "width", "medium", "year"] as const;

/** A photo in the list: already on the site (url) or just picked (file + local preview). */
type Photo = { key: string; src: string; url?: string; file?: File };

let photoCounter = 0;
const nextKey = () => `p${++photoCounter}`;

/** "60 × 80 cm" → { height: "60", width: "80" } */
function parseSize(size?: string) {
  const m = size?.match(/^\s*([\d.,]+)\s*[×x]\s*([\d.,]+)/i);
  return { height: m?.[1].replace(",", ".") ?? "", width: m?.[2].replace(",", ".") ?? "" };
}

/**
 * One form for both "add" and "edit". Photos are kept in state so they can be
 * reordered (↑ ↓), removed and added; on submit the order travels in `order`
 * and only the newly picked files are attached (see parseForm in actions.ts).
 */
export function PaintingForm({ painting }: { painting?: Painting }) {
  const editing = !!painting;
  const [state, action, pending] = useActionState<FormState, FormData>(editing ? editPainting : uploadPainting, {});
  const formRef = useRef<HTMLFormElement>(null);
  const [photos, setPhotos] = useState<Photo[]>(() =>
    (painting?.images ?? []).map((url) => ({ key: nextKey(), src: url, url })),
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const size = parseSize(painting?.size);

  const clearError = (field: keyof FieldErrors) => setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));

  const addFiles = (list: FileList | null) => {
    const added = Array.from(list ?? []).map((file) => ({ key: nextKey(), src: URL.createObjectURL(file), file }));
    if (added.length) {
      setPhotos((prev) => [...prev, ...added]);
      clearError("images");
    }
  };
  const move = (i: number, by: -1 | 1) =>
    setPhotos((prev) => {
      const j = i + by;
      if (j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  const remove = (i: number) =>
    setPhotos((prev) => {
      if (prev[i].file) URL.revokeObjectURL(prev[i].src);
      return prev.filter((_, k) => k !== i);
    });

  // Nothing is sent to the server until every required field is filled in.
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const found: FieldErrors = {};
    if (photos.length === 0) found.images = "Add at least one photo.";
    if (!String(form.get("title") ?? "").trim()) found.title = "Enter a title.";
    if (!String(form.get("description") ?? "").trim()) found.description = "Enter a description.";
    if (!isPositive(form.get("height"))) found.height = "Enter the height in cm.";
    if (!isPositive(form.get("width"))) found.width = "Enter the width in cm.";
    if (!String(form.get("medium") ?? "").trim()) found.medium = "Enter the medium, e.g. Oil on canvas.";
    const year = Number(form.get("year"));
    if (!Number.isInteger(year) || year < MIN_YEAR || year > MAX_YEAR) found.year = `Enter a year (${MIN_YEAR}–${MAX_YEAR}).`;

    setErrors(found);
    const first = FIELD_ORDER.find((field) => found[field]);
    if (first) {
      const target = e.currentTarget.querySelector<HTMLElement>(`[data-field="${first}"]`);
      target?.scrollIntoView({ behavior: "smooth", block: "center" });
      target?.querySelector<HTMLElement>("input:not([type=file]), textarea")?.focus({ preventScroll: true });
      return;
    }

    // Photo order + only the new files (the visible file input has no name on purpose).
    const newFiles = photos.filter((p) => p.file);
    form.delete("images");
    newFiles.forEach((p) => form.append("images", p.file!));
    form.set("order", JSON.stringify(photos.map((p) => (p.url ? `u:${p.url}` : `n:${newFiles.indexOf(p)}`))));
    startTransition(() => action(form));
  };

  // Clear the form after a successful upload (edit redirects away instead).
  useEffect(() => {
    if (state.ok && !editing) {
      formRef.current?.reset();
      setPhotos([]);
    }
  }, [state, editing]);

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="form">
      {painting && <input type="hidden" name="id" value={painting.id} />}

      <div data-field="images" data-invalid={errors.images ? "" : undefined}>
        <label className="drop">
          <span>{photos.length ? "Add more photos" : "Choose photos"}</span>
          {/* On phones this opens the camera roll or camera directly. */}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = ""; // allow picking the same file again
            }}
          />
        </label>
        {errors.images && <p className="field-error">{errors.images}</p>}
        {photos.length > 0 && (
          <>
            <p className="photo-hint">The first photo is the cover. Use the arrows to change the order.</p>
            <ul className="photo-list">
              {photos.map((p, i) => (
                <li key={p.key}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.src} alt={`Photo ${i + 1}`} />
                  {i === 0 && <span className="cover-tag">Cover</span>}
                  <div className="photo-actions">
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move earlier">
                      ←
                    </button>
                    <button type="button" onClick={() => move(i, 1)} disabled={i === photos.length - 1} aria-label="Move later">
                      →
                    </button>
                    <button type="button" className="danger" onClick={() => remove(i)} aria-label="Remove photo">
                      ✕
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <label data-field="title">
        Title
        <input
          name="title"
          maxLength={120}
          defaultValue={painting?.title}
          aria-invalid={!!errors.title}
          onChange={() => clearError("title")}
        />
        {errors.title && <span className="field-error">{errors.title}</span>}
      </label>
      <label data-field="description">
        Description
        <textarea
          name="description"
          rows={5}
          placeholder="Story, inspiration, technique…"
          defaultValue={painting?.description}
          aria-invalid={!!errors.description}
          onChange={() => clearError("description")}
        />
        {errors.description && <span className="field-error">{errors.description}</span>}
      </label>

      <div className="row">
        <label>
          Price
          <input
            name="price"
            type="number"
            min={0}
            step={1}
            inputMode="numeric"
            placeholder="Leave empty = on request"
            defaultValue={painting?.price ?? ""}
          />
        </label>
        <fieldset className="segmented">
          <legend>Currency</legend>
          {["EUR", "USD", "GBP"].map((c) => (
            <label key={c}>
              <input type="radio" name="currency" value={c} defaultChecked={c === (painting?.currency ?? "EUR")} />
              <span>{c}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className="row">
        {(["height", "width"] as const).map((dim) => (
          <label key={dim} data-field={dim}>
            {dim === "height" ? "Height (cm)" : "Width (cm)"}
            <input
              name={dim}
              type="number"
              inputMode="decimal"
              min={1}
              step="any"
              placeholder={dim === "height" ? "60" : "80"}
              defaultValue={size[dim]}
              aria-invalid={!!errors[dim]}
              onChange={() => clearError(dim)}
            />
            {errors[dim] && <span className="field-error">{errors[dim]}</span>}
          </label>
        ))}
      </div>

      <div className="row">
        <label data-field="medium">
          Medium
          <input
            name="medium"
            defaultValue={painting?.medium ?? "Oil on canvas"}
            placeholder="Oil on canvas"
            aria-invalid={!!errors.medium}
            onChange={() => clearError("medium")}
          />
          {errors.medium && <span className="field-error">{errors.medium}</span>}
        </label>
        <label className="short" data-field="year">
          Year
          <input
            name="year"
            type="number"
            inputMode="numeric"
            min={MIN_YEAR}
            max={MAX_YEAR}
            defaultValue={painting?.year ?? new Date().getFullYear()}
            aria-invalid={!!errors.year}
            onChange={() => clearError("year")}
          />
          {errors.year && <span className="field-error">{errors.year}</span>}
        </label>
      </div>

      <label className="check">
        <input type="checkbox" name="sold" defaultChecked={painting?.sold} /> Already sold
      </label>

      {state.error && <p className="msg error">{state.error}</p>}
      {state.ok && <p className="msg ok">{state.ok}</p>}

      <button className="cta" disabled={pending}>
        {pending ? "Saving…" : editing ? "Save changes" : "Publish painting"}
      </button>
    </form>
  );
}
