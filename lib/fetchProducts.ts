import type { FakeStoreProduct, Product } from "@/lib/types";

const FAKE_STORE_PRODUCTS_URL = "https://fakestoreapi.com/products";

function mapProduct(item: FakeStoreProduct): Product {
  const rating = item.rating;
  const hasRating =
    rating != null &&
    typeof rating.rate === "number" &&
    typeof rating.count === "number";

  return {
    id: item.id,
    title: item.title,
    price: item.price,
    description: item.description,
    category: item.category,
    imageUrl: item.image,
    imageAlt: item.title,
    ratingRate: hasRating ? rating.rate : null,
    ratingCount: hasRating ? rating.count : null,
  };
}

function dedupeById(products: Product[]): Product[] {
  const seen = new Set<number>();
  const unique: Product[] = [];

  for (const product of products) {
    if (seen.has(product.id)) {
      continue;
    }
    seen.add(product.id);
    unique.push(product);
  }

  return unique;
}

export function productStreamUrl(category: string | null): string {
  if (category == null) {
    return FAKE_STORE_PRODUCTS_URL;
  }

  return `${FAKE_STORE_PRODUCTS_URL}/category/${encodeURIComponent(category)}`;
}

export async function fetchProductStream(
  category: string | null,
): Promise<Product[]> {
  const response = await fetch(productStreamUrl(category));

  if (!response.ok) {
    throw new Error("Could not load products.");
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data)) {
    throw new Error("Could not load products.");
  }

  return dedupeById(data.map((item) => mapProduct(item as FakeStoreProduct)));
}
