export type FakeStoreProduct = {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating?: { rate: number; count: number } | null;
};

export type Product = {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  imageUrl: string;
  imageAlt: string;
  ratingRate: number | null;
  ratingCount: number | null;
};

export type RichSlotType = "promo-banner";

export type RichSlot = {
  id: string;
  type: RichSlotType;
  insertAfterRow: number;
  props: { title: string; body?: string; ctaLabel?: string };
};

export type GridItem =
  | { kind: "product"; product: Product }
  | { kind: "rich"; slot: RichSlot };
