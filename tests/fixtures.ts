import type { FakeStoreProduct, Product, RichSlot } from "@/lib/types";

export function makeProduct(
  id: number,
  overrides: Partial<Product> = {},
): Product {
  return {
    id,
    title: `Product ${id}`,
    price: 10 + id,
    description: `Description ${id}`,
    category: "electronics",
    imageUrl: `https://fakestoreapi.com/img/${id}.png`,
    imageAlt: `Product ${id}`,
    ratingRate: 4.2,
    ratingCount: 12,
    ...overrides,
  };
}

export function makeProducts(count: number, startId = 1): Product[] {
  return Array.from({ length: count }, (_, index) =>
    makeProduct(startId + index),
  );
}

export const promoSlot: RichSlot = {
  id: "weekly-promo",
  type: "promo-banner",
  insertAfterRow: 2,
  props: {
    title: "This week’s flyer",
    body: "Save on featured picks.",
    ctaLabel: "See offers",
  },
};

export const categories = [
  "electronics",
  "jewelery",
  "men's clothing",
  "women's clothing",
];

function fakeStoreProduct(
  id: number,
  category: string,
  title: string,
): FakeStoreProduct {
  return {
    id,
    title,
    price: 20 + id,
    description: `${title} description`,
    category,
    image: `https://fakestoreapi.com/img/${id}.png`,
    rating: { rate: 3.9, count: 40 },
  };
}

export const unfilteredCatalog: FakeStoreProduct[] = [
  fakeStoreProduct(1, "men's clothing", "Mens Casual Shirt"),
  fakeStoreProduct(2, "men's clothing", "Mens Cotton Jacket"),
  fakeStoreProduct(3, "men's clothing", "Mens Casual Slim Fit"),
  fakeStoreProduct(4, "men's clothing", "Mens Casual Everyday"),
  fakeStoreProduct(5, "jewelery", "Gold Petite Ring"),
  fakeStoreProduct(6, "jewelery", "Silver Hoop Earrings"),
  fakeStoreProduct(7, "jewelery", "White Gold Princess Ring"),
  fakeStoreProduct(8, "jewelery", "Rose Gold Double Ring"),
  fakeStoreProduct(9, "electronics", "External Hard Drive"),
  fakeStoreProduct(10, "electronics", "SanDisk SSD"),
  fakeStoreProduct(11, "electronics", "Silicon Power SSD"),
  fakeStoreProduct(12, "electronics", "WD 4TB Gaming Drive"),
  fakeStoreProduct(13, "electronics", "Acer Monitor"),
  fakeStoreProduct(14, "electronics", "Samsung Curved Monitor"),
  fakeStoreProduct(15, "women's clothing", "Womens Snowboard Jacket"),
  fakeStoreProduct(16, "women's clothing", "Womens Leather Jacket"),
  fakeStoreProduct(17, "women's clothing", "Womens Rain Jacket"),
  fakeStoreProduct(18, "women's clothing", "Womens Boat Neck Shirt"),
  fakeStoreProduct(19, "women's clothing", "Womens Moisture Shirt"),
  fakeStoreProduct(20, "women's clothing", "Womens Casual Cotton"),
];

export function catalogForCategory(category: string): FakeStoreProduct[] {
  return unfilteredCatalog.filter((product) => product.category === category);
}
