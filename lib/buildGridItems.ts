import type { GridItem, Product, RichSlot } from "@/lib/types";

export function buildGridItems(
  shownProducts: Product[],
  columns: number,
  slots: RichSlot[],
  allMatchesShown: boolean,
): GridItem[] {
  if (shownProducts.length === 0) {
    return [];
  }

  const insertions = new Map<number, RichSlot[]>();

  for (const slot of slots) {
    const insertAfterCount = slot.insertAfterRow * columns;
    let insertAt: number | null = null;

    if (shownProducts.length >= insertAfterCount) {
      insertAt = insertAfterCount;
    } else if (allMatchesShown) {
      insertAt = shownProducts.length;
    }

    if (insertAt !== null) {
      const existing = insertions.get(insertAt) ?? [];
      existing.push(slot);
      insertions.set(insertAt, existing);
    }
  }

  const items: GridItem[] = [];

  shownProducts.forEach((product, index) => {
    items.push({ kind: "product", product });
    const slotsAfterProduct = insertions.get(index + 1);
    if (slotsAfterProduct) {
      for (const slot of slotsAfterProduct) {
        items.push({ kind: "rich", slot });
      }
    }
  });

  return items;
}
