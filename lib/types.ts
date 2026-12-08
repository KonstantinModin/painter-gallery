export type Painting = {
  id: string;
  title: string;
  description: string;
  /** Price in whole currency units, e.g. 1200 = €1,200. `null` = "price on request". */
  price: number | null;
  currency: string;
  /** Free text such as "Oil on canvas" */
  medium?: string;
  /** Free text such as "60 × 80 cm" */
  size?: string;
  year?: number;
  sold?: boolean;
  /** Image URLs; the first one is used as the cover in the list. */
  images: string[];
  createdAt: string;
};

export type NewPainting = Omit<Painting, "id" | "createdAt" | "images">;
