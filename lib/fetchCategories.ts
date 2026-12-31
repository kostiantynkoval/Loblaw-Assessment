const FAKE_STORE_CATEGORIES_URL =
  "https://fakestoreapi.com/products/categories";

function parseCategories(data: unknown): string[] {
  if (!Array.isArray(data) || !data.every((item) => typeof item === "string")) {
    throw new Error("Could not load categories.");
  }

  return data;
}

async function fetchCategoriesFromBrowser(): Promise<string[]> {
  const response = await fetch(FAKE_STORE_CATEGORIES_URL);

  if (!response.ok) {
    throw new Error("Could not load categories.");
  }

  return parseCategories(await response.json());
}

export async function fetchCategories(): Promise<string[]> {
  try {
    const response = await fetch("/api/categories");

    if (response.ok) {
      return parseCategories(await response.json());
    }
  } catch {
    // The Next.js route is the primary source. Fall through if it cannot be reached.
  }

  // Fake Store may challenge server-side fetches while still allowing the browser.
  return fetchCategoriesFromBrowser();
}
