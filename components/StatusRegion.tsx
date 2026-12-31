"use client";

import { Button } from "react-aria-components";
import styles from "./StatusRegion.module.css";

type StatusRegionProps = {
  isError: boolean;
  isEmpty: boolean;
  onRetry: () => void;
};

export function StatusRegion({ isError, isEmpty, onRetry }: StatusRegionProps) {
  if (isError) {
    return (
      <div className={styles.region} role="alert">
        <p>Could not load products.</p>
        <Button className={styles.retry} onPress={onRetry}>
          Retry
        </Button>
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className={styles.region}>
        <p>No products found.</p>
      </div>
    );
  }

  return null;
}
