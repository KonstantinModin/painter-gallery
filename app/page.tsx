import Link from "next/link";
import { listPaintings } from "@/lib/storage";
import { formatPrice } from "@/lib/format";
import AutoRefresh from "@/components/AutoRefresh";
import Hero from "@/components/Hero";
import About from "@/components/About";

// Always read the latest catalog, so a new upload appears without a rebuild.
export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const paintings = await listPaintings();

  return (
    <>
      <AutoRefresh />
      <Hero total={paintings.length} available={paintings.filter((p) => !p.sold).length} />
      <section id="paintings" className="gallery" aria-labelledby="paintings-title">
        <h2 id="paintings-title" className="section-title">Paintings</h2>
      {paintings.length === 0 ? (
        <p className="empty">No paintings yet — check back soon.</p>
      ) : (
        <ul className="grid">
          {paintings.map((p, i) => (
            <li key={p.id}>
              <Link href={`/paintings/${p.id}`} className="card">
                <div className="card-img">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.images[0]}
                    alt={p.title}
                    loading={i < 2 ? "eager" : "lazy"}
                    decoding="async"
                  />
                  {p.images.length > 1 && (
                    <span className="badge" aria-label={`${p.images.length} photos`}>
                      {p.images.length} photos
                    </span>
                  )}
                </div>
                <div className="card-body">
                  <h3>{p.title}</h3>
                  <p className={p.sold ? "price sold" : "price"}>{formatPrice(p)}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
      </section>
      <About />
    </>
  );
}
