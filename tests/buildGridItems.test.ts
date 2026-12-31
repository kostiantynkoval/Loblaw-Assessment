import { describe, expect, it } from "vitest";
import { buildGridItems } from "@/lib/buildGridItems";
import { makeProducts, promoSlot } from "./fixtures";

function bannerIndex(items: ReturnType<typeof buildGridItems>) {
  return items.findIndex((item) => item.kind === "rich");
}

describe("buildGridItems", () => {
  it("inserts the banner immediately after the 8th product for 4 columns and insertAfterRow 2", () => {
    const items = buildGridItems(makeProducts(12), 4, [promoSlot], false);

    expect(bannerIndex(items)).toBe(8);
    expect(items[7]).toMatchObject({ kind: "product", product: { id: 8 } });
    expect(items[8]).toMatchObject({ kind: "rich" });
    expect(items[9]).toMatchObject({ kind: "product", product: { id: 9 } });
  });

  it("moves the banner when insertAfterRow changes without changing grid rendering", () => {
    const items = buildGridItems(
      makeProducts(16),
      4,
      [{ ...promoSlot, insertAfterRow: 3 }],
      false,
    );

    expect(bannerIndex(items)).toBe(12);
    expect(items[11]).toMatchObject({ kind: "product", product: { id: 12 } });
    expect(items[13]).toMatchObject({ kind: "product", product: { id: 13 } });
  });

  it("places the banner after the 4th product on a 2-column grid", () => {
    const items = buildGridItems(makeProducts(8), 2, [promoSlot], false);
    expect(bannerIndex(items)).toBe(4);
  });

  it("places the banner after the 6th product on a 3-column grid", () => {
    const items = buildGridItems(makeProducts(9), 3, [promoSlot], false);
    expect(bannerIndex(items)).toBe(6);
  });

  it("updates banner index when column count changes from 4 to 2", () => {
    const shown = makeProducts(8);
    const fourColumns = buildGridItems(shown, 4, [promoSlot], false);
    const twoColumns = buildGridItems(shown, 2, [promoSlot], false);

    expect(bannerIndex(fourColumns)).toBe(8);
    expect(bannerIndex(twoColumns)).toBe(4);
  });

  it("keeps the banner after row N when the shown list grows", () => {
    const firstReveal = buildGridItems(makeProducts(8), 4, [promoSlot], false);
    const laterReveal = buildGridItems(makeProducts(16), 4, [promoSlot], false);

    expect(bannerIndex(firstReveal)).toBe(8);
    expect(bannerIndex(laterReveal)).toBe(8);
    expect(laterReveal[9]).toMatchObject({ kind: "product", product: { id: 9 } });
  });

  it("uses the short-list rule when all matches are shown and row N cannot be filled", () => {
    const items = buildGridItems(makeProducts(4), 4, [promoSlot], true);

    expect(bannerIndex(items)).toBe(4);
    expect(items[3]).toMatchObject({ kind: "product", product: { id: 4 } });
    expect(items[4]).toMatchObject({ kind: "rich" });
  });

  it("does not insert the banner before row N while more matches remain unrevealed", () => {
    const items = buildGridItems(makeProducts(4), 4, [promoSlot], false);
    expect(bannerIndex(items)).toBe(-1);
  });

  it("emits no banner for an empty shown list", () => {
    expect(buildGridItems([], 4, [promoSlot], true)).toEqual([]);
  });
});
