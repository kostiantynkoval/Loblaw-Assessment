import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/categories/route";
import { fetchCategories } from "@/lib/fetchCategories";
import { fetchProductStream } from "@/lib/fetchProducts";
import { catalogForCategory, categories, unfilteredCatalog } from "./fixtures";
import { renderListing } from "./renderListing";

vi.mock("@/hooks/useColumnCount", () => ({
  useColumnCount: () => 4,
  getColumnCount: () => 4,
}));

function jsonResponse(data: unknown, ok = true) {
  return Promise.resolve({
    ok,
    json: async () => data,
  });
}

function productFetchCalls(fetchMock: ReturnType<typeof vi.fn>) {
  return fetchMock.mock.calls
    .map(([input]) => String(input))
    .filter((url) => url.includes("fakestoreapi.com/products"));
}

function firstFetchUrl(fetchMock: ReturnType<typeof vi.fn>) {
  const call = fetchMock.mock.calls[0] as [RequestInfo | URL] | undefined;
  return String(call?.[0]);
}

describe("fetch streams", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("loads categories from GET /api/categories", async () => {
    const fetchMock = vi.fn(() => jsonResponse(categories));
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchCategories()).resolves.toEqual(categories);
    expect(fetchMock).toHaveBeenCalledWith("/api/categories");
  });

  it("proxies Fake Store categories and returns 502 for upstream failure", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => jsonResponse(categories)),
    );

    const success = await GET();
    expect(success.status).toBe(200);
    await expect(success.json()).resolves.toEqual(categories);

    vi.stubGlobal(
      "fetch",
      vi.fn(() => jsonResponse({ error: "nope" }, false)),
    );

    const failure = await GET();
    expect(failure.status).toBe(502);
  });

  it("fetches the unfiltered stream once without limit, offset, or page", async () => {
    const fetchMock = vi.fn(() => jsonResponse(unfilteredCatalog));
    vi.stubGlobal("fetch", fetchMock);

    const products = await fetchProductStream(null);

    expect(products).toHaveLength(20);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const url = firstFetchUrl(fetchMock);
    expect(url).toBe("https://fakestoreapi.com/products");
    expect(url).not.toMatch(/limit|offset|page/);
  });

  it("fetches a category stream once without limit, offset, or page", async () => {
    const fetchMock = vi.fn(() =>
      jsonResponse(catalogForCategory("electronics")),
    );
    vi.stubGlobal("fetch", fetchMock);

    const products = await fetchProductStream("electronics");

    expect(products).toHaveLength(6);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const url = firstFetchUrl(fetchMock);
    expect(url).toBe("https://fakestoreapi.com/products/category/electronics");
    expect(url).not.toMatch(/limit|offset|page/);
  });

  it("encodes category names in the stream URL", async () => {
    const fetchMock = vi.fn(() =>
      jsonResponse(catalogForCategory("men's clothing")),
    );
    vi.stubGlobal("fetch", fetchMock);

    await fetchProductStream("men's clothing");

    expect(firstFetchUrl(fetchMock)).toBe(
      "https://fakestoreapi.com/products/category/men's%20clothing",
    );
  });
});

describe("listing fetch behavior", () => {
  it("applies electronics with one category fetch and does not refetch unfiltered products", async () => {
    const fetchMock = vi.fn((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/categories")) {
        return jsonResponse(categories);
      }
      const categoryMatch = url.match(/\/products\/category\/([^/?]+)/);
      if (categoryMatch) {
        return jsonResponse(
          catalogForCategory(decodeURIComponent(categoryMatch[1])),
        );
      }
      if (url.includes("/products")) {
        return jsonResponse(unfilteredCatalog);
      }
      return Promise.reject(new Error(`Unexpected fetch: ${url}`));
    });
    vi.stubGlobal("fetch", fetchMock);

    const user = userEvent.setup();
    renderListing();
    await screen.findByText("Mens Casual Shirt");

    const unfilteredBeforeApply = productFetchCalls(fetchMock).filter(
      (url) => url === "https://fakestoreapi.com/products",
    ).length;

    await user.click(screen.getByRole("button", { name: /Category/i }));
    await user.click(await screen.findByRole("option", { name: "electronics" }));
    await user.click(screen.getByRole("button", { name: "Apply" }));
    await screen.findByText("You've seen all 6 products.");

    const productUrls = productFetchCalls(fetchMock);
    expect(
      productUrls.filter(
        (url) => url === "https://fakestoreapi.com/products/category/electronics",
      ),
    ).toHaveLength(1);
    expect(
      productUrls.filter((url) => url === "https://fakestoreapi.com/products"),
    ).toHaveLength(unfilteredBeforeApply);
    expect(productUrls.some((url) => /limit|offset|page/.test(url))).toBe(false);
  });

  it("clears back to the unfiltered stream without using limit windows", async () => {
    const fetchMock = vi.fn((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/categories")) {
        return jsonResponse(categories);
      }
      const categoryMatch = url.match(/\/products\/category\/([^/?]+)/);
      if (categoryMatch) {
        return jsonResponse(
          catalogForCategory(decodeURIComponent(categoryMatch[1])),
        );
      }
      if (url.includes("/products")) {
        return jsonResponse(unfilteredCatalog);
      }
      return Promise.reject(new Error(`Unexpected fetch: ${url}`));
    });
    vi.stubGlobal("fetch", fetchMock);

    const user = userEvent.setup();
    renderListing();
    await screen.findByText("Mens Casual Shirt");

    await user.click(screen.getByRole("button", { name: /Category/i }));
    await user.click(await screen.findByRole("option", { name: "electronics" }));
    await user.click(screen.getByRole("button", { name: "Apply" }));
    await screen.findByText("You've seen all 6 products.");

    await user.click(screen.getByRole("button", { name: "Clear" }));
    await screen.findByText("Mens Casual Shirt");

    const unfilteredCalls = productFetchCalls(fetchMock).filter(
      (url) => url === "https://fakestoreapi.com/products",
    );
    expect(unfilteredCalls.length).toBeGreaterThanOrEqual(1);
    expect(unfilteredCalls.length).toBeLessThanOrEqual(2);
    expect(
      productFetchCalls(fetchMock).some((url) => /limit|offset|page/.test(url)),
    ).toBe(false);
  });

  it("does not fetch products again when the UI reveals more items", async () => {
    class RevealingObserver implements IntersectionObserver {
      readonly root = null;
      readonly rootMargin = "";
      readonly thresholds = [];
      private readonly callback: IntersectionObserverCallback;

      constructor(callback: IntersectionObserverCallback) {
        this.callback = callback;
      }

      observe() {
        this.callback(
          [{ isIntersecting: true } as IntersectionObserverEntry],
          this,
        );
      }

      unobserve() {}
      disconnect() {}
      takeRecords(): IntersectionObserverEntry[] {
        return [];
      }
    }

    vi.stubGlobal("IntersectionObserver", RevealingObserver);

    const fetchMock = vi.fn((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/api/categories")) {
        return jsonResponse(categories);
      }
      if (url.includes("/products")) {
        return jsonResponse(unfilteredCatalog);
      }
      return Promise.reject(new Error(`Unexpected fetch: ${url}`));
    });
    vi.stubGlobal("fetch", fetchMock);

    renderListing();

    expect(await screen.findByText("You've seen all 20 products.")).toBeInTheDocument();
    expect(screen.getAllByTestId("product-tile")).toHaveLength(20);
    expect(
      productFetchCalls(fetchMock).filter(
        (url) => url === "https://fakestoreapi.com/products",
      ),
    ).toHaveLength(1);
  });
});
