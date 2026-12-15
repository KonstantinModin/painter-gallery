import type { Metadata } from "next";
import Link from "next/link";
import { isAdmin } from "@/lib/auth";
import { listPaintings } from "@/lib/storage";
import { formatPrice } from "@/lib/format";
import { logout, removePainting } from "./actions";
import { LoginForm, PaintingForm } from "./forms";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Studio", robots: { index: false } };

export default async function AdminPage() {
  if (!(await isAdmin())) {
    return (
      <section className="admin narrow">
        <h1>Studio login</h1>
        <LoginForm />
      </section>
    );
  }

  const paintings = await listPaintings();

  return (
    <section className="admin">
      <div className="admin-head">
        <h1>Add a painting</h1>
        <form action={logout}>
          <button className="link-btn">Log out</button>
        </form>
      </div>

      <PaintingForm />

      <h2 className="admin-sub">On the site ({paintings.length})</h2>
      <ul className="admin-list">
        {paintings.map((p) => (
          <li key={p.id}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.images[0]} alt="" />
            <div>
              <Link href={`/paintings/${p.id}`}>{p.title}</Link>
              <small>
                {formatPrice(p)} · {p.images.length} photo{p.images.length === 1 ? "" : "s"}
              </small>
            </div>
            <Link className="link-btn" href={`/admin/edit/${p.id}`}>
              Edit
            </Link>
            <form action={removePainting}>
              <input type="hidden" name="id" value={p.id} />
              <button className="link-btn danger" aria-label={`Delete ${p.title}`}>
                Delete
              </button>
            </form>
          </li>
        ))}
      </ul>
    </section>
  );
}
