"use client";

import { Button } from "react-aria-components";
import type { RichSlot } from "@/lib/types";
import styles from "./PromoBanner.module.css";

type PromoBannerProps = {
  slot: RichSlot;
};

export function PromoBanner({ slot }: PromoBannerProps) {
  return (
    <aside className={styles.banner} data-testid="promo-banner">
      <div>
        <h2 className={styles.title}>{slot.props.title}</h2>
        {slot.props.body ? <p className={styles.body}>{slot.props.body}</p> : null}
      </div>
      {slot.props.ctaLabel ? (
        <Button className={styles.cta}>{slot.props.ctaLabel}</Button>
      ) : null}
    </aside>
  );
}
