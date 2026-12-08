import type { Painting } from "./types";

export function formatPrice(p: Pick<Painting, "price" | "currency" | "sold">): string {
  if (p.sold) return "Sold";
  if (p.price == null) return "Price on request";
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency: p.currency || "EUR",
    maximumFractionDigits: 0,
  }).format(p.price);
}
