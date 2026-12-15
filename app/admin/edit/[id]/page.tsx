import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { getPainting } from "@/lib/storage";
import { PaintingForm } from "../../forms";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Edit painting", robots: { index: false } };

export default async function EditPaintingPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) redirect("/admin"); // login form lives there

  const painting = await getPainting((await params).id);
  if (!painting) notFound();

  return (
    <section className="admin">
      <div className="admin-head">
        <h1>Edit painting</h1>
        <Link className="link-btn" href={`/paintings/${painting.id}`}>
          Cancel
        </Link>
      </div>
      {/* key: reset the form state if the painting changes */}
      <PaintingForm key={painting.id} painting={painting} />
    </section>
  );
}
