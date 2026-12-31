"use client";

import {
  Button,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Select,
  SelectValue,
} from "react-aria-components";
import styles from "./FilterBar.module.css";

const ALL_CATEGORY = "all";

type FilterBarProps = {
  categories: string[] | undefined;
  draftCategory: string;
  isCategoriesPending: boolean;
  isCategoriesError: boolean;
  isProductsPending: boolean;
  onDraftCategoryChange: (value: string) => void;
  onApply: () => void;
  onClear: () => void;
  onRetryCategories: () => void;
};

export function FilterBar({
  categories,
  draftCategory,
  isCategoriesPending,
  isCategoriesError,
  isProductsPending,
  onDraftCategoryChange,
  onApply,
  onClear,
  onRetryCategories,
}: FilterBarProps) {
  const controlsDisabled = isCategoriesPending || isCategoriesError;

  return (
    <section className={styles.bar} aria-label="Product filters">
      {isCategoriesPending ? (
        <p className={styles.loading} data-testid="categories-loading">
          Loading categories…
        </p>
      ) : null}

      {isCategoriesError ? (
        <div className={styles.error} role="alert">
          <p>Could not load categories.</p>
          <Button className={styles.secondary} onPress={onRetryCategories}>
            Retry
          </Button>
        </div>
      ) : null}

      <Select
        className={styles.select}
        selectedKey={draftCategory}
        onSelectionChange={(key) => {
          if (key != null) {
            onDraftCategoryChange(String(key));
          }
        }}
        isDisabled={controlsDisabled}
      >
        <Label className={styles.label}>Category</Label>
        <Button className={styles.selectButton}>
          <SelectValue />
          <span aria-hidden="true">▾</span>
        </Button>
        <Popover className={styles.popover}>
          <ListBox className={styles.listBox}>
            <ListBoxItem id={ALL_CATEGORY} className={styles.option}>
              All
            </ListBoxItem>
            {(categories ?? []).map((category) => (
              <ListBoxItem
                key={category}
                id={category}
                className={styles.option}
              >
                {category}
              </ListBoxItem>
            ))}
          </ListBox>
        </Popover>
      </Select>

      <div className={styles.actions}>
        <Button
          className={styles.primary}
          onPress={onApply}
          isDisabled={controlsDisabled || isProductsPending}
        >
          Apply
        </Button>
        <Button
          className={styles.secondary}
          onPress={onClear}
          isDisabled={controlsDisabled || isProductsPending}
        >
          Clear
        </Button>
      </div>
    </section>
  );
}

export { ALL_CATEGORY };
