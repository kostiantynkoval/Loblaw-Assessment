"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ALL_CATEGORY, FilterBar } from "@/components/FilterBar";
import { ProductGrid } from "@/components/ProductGrid";
import { StatusRegion } from "@/components/StatusRegion";
import { richSlots } from "@/config/richSlots";
import { useCategories } from "@/hooks/useCategories";
import { useColumnCount } from "@/hooks/useColumnCount";
import { useProductStream } from "@/hooks/useProductStream";
import { useRevealWindow } from "@/hooks/useRevealWindow";
import { buildGridItems } from "@/lib/buildGridItems";
import { toastQuerySettle } from "@/lib/toastQueue";
import styles from "./ProductListingPage.module.css";

export function ProductListingPage() {
  const categoriesQuery = useCategories();
  const [draftCategory, setDraftCategory] = useState(ALL_CATEGORY);
  const [appliedCategory, setAppliedCategory] = useState<string | null>(null);
  const [streamGeneration, setStreamGeneration] = useState(0);
  const productQuery = useProductStream(appliedCategory);
  const columns = useColumnCount();
  const loaded = productQuery.data ?? [];
  const { visibleCount, hasMore, revealMore } = useRevealWindow(
    loaded.length,
    `${appliedCategory ?? "all"}:${streamGeneration}`,
  );
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (categoriesQuery.isSuccess) {
      toastQuerySettle(
        `categories:success:${categoriesQuery.dataUpdatedAt}`,
        { title: "Categories loaded.", tone: "success" },
      );
    } else if (categoriesQuery.isError) {
      toastQuerySettle(
        `categories:error:${categoriesQuery.errorUpdatedAt}`,
        { title: "Could not load categories.", tone: "failure" },
      );
    }
  }, [
    categoriesQuery.isSuccess,
    categoriesQuery.isError,
    categoriesQuery.dataUpdatedAt,
    categoriesQuery.errorUpdatedAt,
  ]);

  useEffect(() => {
    if (productQuery.isSuccess) {
      toastQuerySettle(
        `products:${appliedCategory ?? "all"}:${streamGeneration}:success:${productQuery.dataUpdatedAt}`,
        {
          title: "Products loaded.",
          description: `${productQuery.data.length} products.`,
          tone: "success",
        },
      );
    } else if (productQuery.isError) {
      toastQuerySettle(
        `products:${appliedCategory ?? "all"}:${streamGeneration}:error:${productQuery.errorUpdatedAt}`,
        { title: "Could not load products.", tone: "failure" },
      );
    }
  }, [
    appliedCategory,
    streamGeneration,
    productQuery.isSuccess,
    productQuery.isError,
    productQuery.data,
    productQuery.dataUpdatedAt,
    productQuery.errorUpdatedAt,
  ]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          revealMore();
        }
      },
      { rootMargin: "200px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, revealMore, visibleCount]);

  const shown = loaded.slice(0, visibleCount);
  const allMatchesShown = productQuery.isSuccess && !hasMore;
  const gridItems = useMemo(
    () => buildGridItems(shown, columns, richSlots, allMatchesShown),
    [shown, columns, allMatchesShown],
  );

  const applyCategory = () => {
    const nextCategory =
      draftCategory === ALL_CATEGORY ? null : draftCategory;
    setAppliedCategory(nextCategory);
    setStreamGeneration((current) => current + 1);
  };

  const clearCategory = () => {
    setDraftCategory(ALL_CATEGORY);
    setAppliedCategory(null);
    setStreamGeneration((current) => current + 1);
  };

  const showProductGrid =
    productQuery.isSuccess && loaded.length > 0 && !productQuery.isPending;

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1>Products</h1>
        <p>Browse the catalog, filter by category, and scroll for more.</p>
      </header>

      <FilterBar
        categories={categoriesQuery.data}
        draftCategory={draftCategory}
        isCategoriesPending={categoriesQuery.isPending}
        isCategoriesError={categoriesQuery.isError}
        isProductsPending={productQuery.isPending}
        onDraftCategoryChange={setDraftCategory}
        onApply={applyCategory}
        onClear={clearCategory}
        onRetryCategories={() => {
          void categoriesQuery.refetch();
        }}
      />

      <StatusRegion
        isError={productQuery.isError}
        isEmpty={productQuery.isSuccess && loaded.length === 0}
        onRetry={() => {
          void productQuery.refetch();
        }}
      />

      {productQuery.isPending ? (
        <ProductGrid items={[]} isLoading />
      ) : null}

      {showProductGrid ? (
        <>
          <ProductGrid items={gridItems} isLoading={false} />
          {hasMore ? (
            <div
              ref={sentinelRef}
              className={styles.sentinel}
              data-testid="load-more-sentinel"
            />
          ) : (
            <p className={styles.end} data-testid="end-of-results">
              You&apos;ve seen all {loaded.length} products.
            </p>
          )}
        </>
      ) : null}
    </main>
  );
}
