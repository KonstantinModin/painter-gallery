import { ABOUT, ABOUT_TITLE, ARTIST_NAME, getAboutPhoto } from "@/lib/artist";

export default function About() {
  const photo = getAboutPhoto();

  return (
    <section id="about" className="about" aria-labelledby="about-title">
      <figure className="about-photo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo.src}
          alt={photo.isPlaceholder ? "" : `${ARTIST_NAME} at work`}
          loading="lazy"
          decoding="async"
        />
      </figure>
      <div className="about-text">
        <p className="eyebrow">{ARTIST_NAME}</p>
        <h2 id="about-title" className="section-title">
          {ABOUT_TITLE}
        </h2>
        {ABOUT.map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>
    </section>
  );
}
