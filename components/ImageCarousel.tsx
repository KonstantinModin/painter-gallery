"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Swipeable photo carousel built on native CSS scroll-snap:
 * - finger swipe on phones (no JS gesture code, so it feels native)
 * - arrow buttons + keyboard ← → on desktop
 * - dots show position and jump to a photo
 */
export default function ImageCarousel({ images, alt }: { images: string[]; alt: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  // Track which slide is visible.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setIndex(Number((e.target as HTMLElement).dataset.i));
        }
      },
      { root: el, threshold: 0.6 },
    );
    el.querySelectorAll("[data-i]").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [images]);

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(images.length - 1, i));
    el.scrollTo({ left: clamped * el.clientWidth, behavior: "smooth" });
  };

  const multi = images.length > 1;

  return (
    <div
      className="carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label={`Photos of ${alt}`}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(index + 1);
        if (e.key === "ArrowLeft") go(index - 1);
      }}
    >
      <div className="carousel-track" ref={track}>
        {images.map((src, i) => (
          <div
            className="carousel-slide"
            key={src}
            data-i={i}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${images.length}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`${alt} — photo ${i + 1}`} loading={i === 0 ? "eager" : "lazy"} />
          </div>
        ))}
      </div>

      {multi && (
        <>
          <button
            className="carousel-btn prev"
            onClick={() => go(index - 1)}
            disabled={index === 0}
            aria-label="Previous photo"
          >
            ‹
          </button>
          <button
            className="carousel-btn next"
            onClick={() => go(index + 1)}
            disabled={index === images.length - 1}
            aria-label="Next photo"
          >
            ›
          </button>
          <div className="dots">
            {images.map((_, i) => (
              <button
                key={i}
                className={i === index ? "dot active" : "dot"}
                onClick={() => go(i)}
                aria-label={`Go to photo ${i + 1}`}
                aria-current={i === index}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
