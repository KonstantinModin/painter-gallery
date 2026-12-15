import "server-only";
export { ARTIST_NAME } from "./constants";

export const ARTIST_TAGLINE =
  "Original oil paintings of light, water and quiet places.";
export const ARTIST_BIO =
  "I paint on location and finish in the studio — harbours at dusk, gardens after rain, rooms in the late afternoon. Every work here is a one-of-a-kind original.";

export const ABOUT_TITLE = "About me";
export const ABOUT: string[] = [
  "I grew up by the sea, and most of my paintings still begin there — with the way light sits on water in the last hour of the day. I studied at art school, but I learned the most by carrying a small easel to the same places again and again, in every season.",
  "I work mainly in oils, on canvas and linen. Each painting starts outdoors as a quick study and is finished slowly in my studio, layer by layer, sometimes over several weeks. I like thick paint in the light and thin glazes in the shadows.",
  "Every work here is an original, signed on the back and shipped carefully wrapped. If a painting speaks to you, or you would like something made for a particular wall or place, write to me — I am always happy to talk.",
];

const ARTIST_PHOTO = { src: "/artist.jpeg", isPlaceholder: false };
const ABOUT_PHOTO = { src: "/artist.jpeg", isPlaceholder: false };

export function getArtistPhoto(): { src: string; isPlaceholder: boolean } {
  return ARTIST_PHOTO;
}

export function getAboutPhoto(): { src: string; isPlaceholder: boolean } {
  return ABOUT_PHOTO;
}
