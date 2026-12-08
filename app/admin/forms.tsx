"use client";

import { useActionState, useEffect, useRef, useState } from "react";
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

export function UploadForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(uploadPainting, {});
  const formRef = useRef<HTMLFormElement>(null);
  const [previews, setPreviews] = useState<string[]>([]);

  // Clear the form after a successful upload.
  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset();
      setPreviews([]);
    }
  }, [state]);

  useEffect(() => () => previews.forEach(URL.revokeObjectURL), [previews]);

  return (
    <form ref={formRef} action={action} className="form">
      <label className="drop">
        <span>{previews.length ? "Change photos" : "Choose photos (first = cover)"}</span>
        {/* On phones this opens the camera roll or camera directly. */}
        <input
          type="file"
          name="images"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          required
          onChange={(e) =>
            setPreviews(Array.from(e.target.files ?? []).map((f) => URL.createObjectURL(f)))
          }
        />
      </label>
      {previews.length > 0 && (
        <div className="previews">
          {previews.map((src) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} alt="" />
          ))}
        </div>
      )}

      <label>
        Title
        <input name="title" required maxLength={120} />
      </label>
      <label>
        Description
        <textarea name="description" rows={5} placeholder="Story, inspiration, technique…" />
      </label>

      <div className="row">
        <label>
          Price
          <input name="price" type="number" min={0} step={1} inputMode="numeric" placeholder="Leave empty = on request" />
        </label>
        <label className="short">
          Currency
          <select name="currency" defaultValue="EUR">
            <option>EUR</option>
            <option>USD</option>
            <option>GBP</option>
          </select>
        </label>
      </div>

      <div className="row">
        <label>
          Medium
          <input name="medium" placeholder="Oil on canvas" />
        </label>
        <label>
          Size
          <input name="size" placeholder="60 × 80 cm" />
        </label>
        <label className="short">
          Year
          <input name="year" type="number" inputMode="numeric" min={1900} max={2100} />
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
