"use client";

import { ProductTile } from "@/components/ProductTile";
import { richRegistry } from "@/lib/richRegistry";
import type { GridItem } from "@/lib/types";
import styles from "./ProductGrid.module.css";

type ProductGridProps = {
  items: GridItem[];
  isLoading: boolean;
};

export function ProductGrid({ items, isLoading }: ProductGridProps) {
  if (isLoading) {
    return (
      <div
        className={styles.grid}
        data-testid="product-grid-loading"
        aria-busy="true"
        aria-live="polite"
      >
        <p className={styles.loadingCopy}>Loading products…</p>
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className={styles.skeleton} />
        ))}
      </div>
    );
  }

  return (
    <div className={styles.grid} data-testid="product-grid">
      {items.map((item) => {
        if (item.kind === "product") {
          return <ProductTile key={item.product.id} product={item.product} />;
        }

        const RichComponent = richRegistry[item.slot.type];
        return (
          <div key={item.slot.id} className={styles.rich}>
            <RichComponent slot={item.slot} />
          </div>
        );
      })}
    </div>
  );
}
