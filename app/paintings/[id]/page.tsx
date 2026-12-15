import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { isAdmin } from "@/lib/auth";
import { getPainting } from "@/lib/storage";
import { formatPrice } from "@/lib/format";
import ImageCarousel from "@/components/ImageCarousel";
import { CONTACT_EMAIL } from "@/lib/constants";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPainting((await params).id);
  if (!p) return {};
  return {
    title: p.title,
    description: p.description.slice(0, 160),
    openGraph: { title: p.title, images: p.images.slice(0, 1) },
  };
}

export default async function PaintingPage({ params }: Props) {
  const p = await getPainting((await params).id);
  if (!p) notFound();

  const admin = await isAdmin();
  const contact = CONTACT_EMAIL || undefined;
  const facts = [
    ["Medium", p.medium],
    ["Size", p.size],
    ["Year", p.year?.toString()],
  ].filter((f): f is [string, string] => Boolean(f[1]));

  return (
    <article className="detail">
      <ImageCarousel images={p.images} alt={p.title} />

      <div className="detail-body">
        <h1>{p.title}</h1>
        <p className={p.sold ? "price big sold" : "price big"}>{formatPrice(p)}</p>

        {facts.length > 0 && (
          <dl className="facts">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        )}

        <div className="description">
          {p.description.split(/\n{2,}/).map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        {admin && (
          <Link className="cta" href={`/admin/edit/${p.id}`}>
            Edit
          </Link>
        )}

        {contact && !p.sold && (
          <a
            className="cta"
            href={`mailto:${contact}?subject=${encodeURIComponent(`Enquiry: ${p.title}`)}`}
          >
            Enquire about this painting
          </a>
        )}
      </div>
    </article>
  );
}
