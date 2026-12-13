import {
  ARTIST_BIO,
  ARTIST_NAME,
  ARTIST_TAGLINE,
  getArtistPhoto,
} from "@/lib/artist";

export default function Hero({
  available,
  total,
}: {
  available: number;
  total: number;
}) {
  const photo = getArtistPhoto();

  return (
    <section className="hero" aria-labelledby="hero-title">
      <figure className="hero-photo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo.src}
          alt={
            photo.isPlaceholder
              ? ""
              : `Portrait of ${ARTIST_NAME} in the studio`
          }
          fetchPriority="high"
          decoding="async"
        />
      </figure>

      <div className="hero-text">
        <p className="eyebrow">Painter · Original works</p>
        <h1 id="hero-title">{ARTIST_NAME}</h1>
        <p className="hero-tagline">{ARTIST_TAGLINE}</p>
        <p className="hero-bio">{ARTIST_BIO}</p>

        <div className="hero-actions">
          <a href="#paintings" className="cta hero-cta">
            View the paintings <span aria-hidden="true">↓</span>
          </a>
          {total > 0 && (
            <p className="hero-count">
              {total} {total === 1 ? "work" : "works"}
              {available > 0 && available < total && (
                <> · {available} available</>
              )}
            </p>
          )}
        </div>
      </div>

      <a
        href="#paintings"
        className="scroll-cue"
        aria-label="Scroll to the paintings"
      >
        <span />
      </a>
    </section>
  );
}
