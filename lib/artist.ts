import "server-only";
import fs from "node:fs";
import path from "node:path";

/** Everything the hero shows — edit here (or via env) instead of in JSX. */
export const ARTIST_NAME = process.env.NEXT_PUBLIC_ARTIST_NAME ?? "Anastasia Modina";
export const ARTIST_TAGLINE = "Original oil paintings of light, water and quiet places.";
export const ARTIST_BIO =
  "I paint on location and finish in the studio — harbours at dusk, gardens after rain, rooms in the late afternoon. Every work here is a one-of-a-kind original.";

/** About section — three short paragraphs. Placeholder text: replace with her own words. */
export const ABOUT_TITLE = "About me";
export const ABOUT: string[] = [
  "I grew up by the sea, and most of my paintings still begin there — with the way light sits on water in the last hour of the day. I studied at art school, but I learned the most by carrying a small easel to the same places again and again, in every season.",
  "I work mainly in oils, on canvas and linen. Each painting starts outdoors as a quick study and is finished slowly in my studio, layer by layer, sometimes over several weeks. I like thick paint in the light and thin glazes in the shadows.",
  "Every work here is an original, signed on the back and shipped carefully wrapped. If a painting speaks to you, or you would like something made for a particular wall or place, write to me — I am always happy to talk.",
];

/** Finds public/<base>.<ext> for the first extension that exists. */
function findPublic(base: string): string | null {
  for (const ext of ["jpg", "jpeg", "png", "webp", "avif"]) {
    const file = `${base}.${ext}`;
    if (fs.existsSync(path.join(process.cwd(), "public", file))) return `/${file}`;
  }
  return null;
}

/**
 * Drop a portrait into /public named artist.jpg (or .jpeg / .png / .webp)
 * and it is used automatically. Until then a placeholder is shown.
 */
export function artistPhoto(): { src: string; isPlaceholder: boolean } {
  const src = findPublic("artist");
  return src ? { src, isPlaceholder: false } : { src: "/artist-placeholder.svg", isPlaceholder: true };
}

/** Small photo for the About section: public/about.jpg, else the hero portrait. */
export function aboutPhoto(): { src: string; isPlaceholder: boolean } {
  const src = findPublic("about");
  return src ? { src, isPlaceholder: false } : artistPhoto();
}
