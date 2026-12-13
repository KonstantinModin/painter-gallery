"use client";

import { useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import { login, uploadPainting, type FormState } from "./actions";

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

export function UploadForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(uploadPainting, {});
  const formRef = useRef<HTMLFormElement>(null);
  const [previews, setPreviews] = useState<string[]>([]);
  const [errors, setErrors] = useState<FieldErrors>({});

  const clearError = (field: keyof FieldErrors) => setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));

  // Nothing is sent to the server until every required field is filled in.
  const validate = (e: FormEvent<HTMLFormElement>) => {
    const form = new FormData(e.currentTarget);
    const found: FieldErrors = {};
    if (!form.getAll("images").some((f) => f instanceof File && f.size > 0)) found.images = "Add at least one photo.";
    if (!String(form.get("title") ?? "").trim()) found.title = "Enter a title.";
    if (!String(form.get("description") ?? "").trim()) found.description = "Enter a description.";
    if (!isPositive(form.get("height"))) found.height = "Enter the height in cm.";
    if (!isPositive(form.get("width"))) found.width = "Enter the width in cm.";
    if (!String(form.get("medium") ?? "").trim()) found.medium = "Enter the medium, e.g. Oil on canvas.";
    const year = Number(form.get("year"));
    if (!Number.isInteger(year) || year < MIN_YEAR || year > MAX_YEAR) found.year = `Enter a year (${MIN_YEAR}–${MAX_YEAR}).`;

    setErrors(found);
    const first = FIELD_ORDER.find((field) => found[field]);
    if (!first) return;

    e.preventDefault();
    const target = e.currentTarget.querySelector<HTMLElement>(`[data-field="${first}"]`);
    target?.scrollIntoView({ behavior: "smooth", block: "center" });
    target?.querySelector<HTMLElement>("input:not([type=file]), textarea")?.focus({ preventScroll: true });
  };

  // Clear the form after a successful upload.
  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset();
      setPreviews([]);
    }
  }, [state]);

  useEffect(() => () => previews.forEach(URL.revokeObjectURL), [previews]);

  return (
    <form ref={formRef} action={action} onSubmit={validate} noValidate className="form">
      <label className="drop" data-field="images" data-invalid={errors.images ? "" : undefined}>
        <span>{previews.length ? "Change photos" : "Choose photos (first = cover)"}</span>
        {/* On phones this opens the camera roll or camera directly. */}
        <input
          type="file"
          name="images"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          onChange={(e) => {
            setPreviews(Array.from(e.target.files ?? []).map((f) => URL.createObjectURL(f)));
            clearError("images");
          }}
        />
      </label>
      {errors.images && <p className="field-error">{errors.images}</p>}
      {previews.length > 0 && (
        <div className="previews">
          {previews.map((src) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} alt="" />
          ))}
        </div>
      )}

      <label data-field="title">
        Title
        <input name="title" maxLength={120} aria-invalid={!!errors.title} onChange={() => clearError("title")} />
        {errors.title && <span className="field-error">{errors.title}</span>}
      </label>
      <label data-field="description">
        Description
        <textarea
          name="description"
          rows={5}
          placeholder="Story, inspiration, technique…"
          aria-invalid={!!errors.description}
          onChange={() => clearError("description")}
        />
        {errors.description && <span className="field-error">{errors.description}</span>}
      </label>

      <div className="row">
        <label>
          Price
          <input name="price" type="number" min={0} step={1} inputMode="numeric" placeholder="Leave empty = on request" />
        </label>
        <fieldset className="segmented">
          <legend>Currency</legend>
          {["EUR", "USD", "GBP"].map((c) => (
            <label key={c}>
              <input type="radio" name="currency" value={c} defaultChecked={c === "EUR"} />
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
            defaultValue="Oil on canvas"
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
            defaultValue={new Date().getFullYear()}
            aria-invalid={!!errors.year}
            onChange={() => clearError("year")}
          />
          {errors.year && <span className="field-error">{errors.year}</span>}
        </label>
      </div>

      <label className="check">
        <input type="checkbox" name="sold" /> Already sold
      </label>

      {state.error && <p className="msg error">{state.error}</p>}
      {state.ok && <p className="msg ok">{state.ok}</p>}

      <button className="cta" disabled={pending}>
        {pending ? "Uploading…" : "Publish painting"}
      </button>
    </form>
  );
}
