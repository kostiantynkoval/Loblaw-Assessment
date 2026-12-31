import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { catalogForCategory, categories, unfilteredCatalog } from "./fixtures";
import { renderListing } from "./renderListing";

vi.mock("@/hooks/useColumnCount", () => ({
  useColumnCount: () => 4,
  getColumnCount: () => 4,
}));

function jsonResponse(data: unknown) {
  return Promise.resolve({
    ok: true,
    json: async () => data,
  });
}

function mockCatalogFetch() {
  vi.stubGlobal(
    "fetch",
    vi.fn((input: RequestInfo | URL) => {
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
    }),
  );
}

async function chooseCategory(name: string) {
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: /Category/i }));
  await user.click(await screen.findByRole("option", { name }));
  await user.click(screen.getByRole("button", { name: "Apply" }));
}

describe("filter and banner", () => {
  beforeEach(() => {
    mockCatalogFetch();
  });

  it("shows only electronics after Apply and keeps the banner after the short list", async () => {
    renderListing();

    expect(await screen.findByText("Mens Casual Shirt")).toBeInTheDocument();
    expect(screen.getByText("Gold Petite Ring")).toBeInTheDocument();

    await chooseCategory("electronics");

    expect(await screen.findByText("External Hard Drive")).toBeInTheDocument();
    expect(screen.queryByText("Mens Casual Shirt")).not.toBeInTheDocument();
    expect(screen.queryByText("Gold Petite Ring")).not.toBeInTheDocument();
    expect(screen.getAllByTestId("product-tile")).toHaveLength(6);

    const grid = screen.getByTestId("product-grid");
    const children = Array.from(grid.children);
    const banner = within(grid).getByTestId("promo-banner");
    expect(children.at(-1)?.contains(banner)).toBe(true);
  });

  it("places the jewelery banner after the last product of a short filtered list", async () => {
    renderListing();
    await screen.findByText("Mens Casual Shirt");

    await chooseCategory("jewelery");

    expect(await screen.findByText("Gold Petite Ring")).toBeInTheDocument();
    expect(screen.getAllByTestId("product-tile")).toHaveLength(4);

    const grid = screen.getByTestId("product-grid");
    const children = Array.from(grid.children);
    const banner = within(grid).getByTestId("promo-banner");
    expect(children.at(-1)?.contains(banner)).toBe(true);
  });

  it("returns to the unfiltered grid and recomputes banner position after Clear", async () => {
    const user = userEvent.setup();
    renderListing();
    await screen.findByText("Mens Casual Shirt");

    await chooseCategory("electronics");
    await screen.findByText("You've seen all 6 products.");

    await user.click(screen.getByRole("button", { name: "Clear" }));

    expect(await screen.findByText("Mens Casual Shirt")).toBeInTheDocument();
    expect(screen.getAllByTestId("product-tile")).toHaveLength(8);

    const grid = screen.getByTestId("product-grid");
    const tilesAndBanner = Array.from(grid.children);
    const bannerIndex = tilesAndBanner.findIndex((node) =>
      node.querySelector("[data-testid='promo-banner']"),
    );
    expect(bannerIndex).toBe(8);
  });

  it("does not navigate the document on Apply or Clear", async () => {
    const user = userEvent.setup();
    const href = window.location.href;
    renderListing();
    await screen.findByText("Mens Casual Shirt");

    await chooseCategory("electronics");
    await screen.findByText("External Hard Drive");
    await user.click(screen.getByRole("button", { name: "Clear" }));
    await screen.findByText("Mens Casual Shirt");

    expect(window.location.href).toBe(href);
  });
});
