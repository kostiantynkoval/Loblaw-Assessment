"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "react-aria-components";
import { StarRating } from "@/components/StarRating";
import type { Product } from "@/lib/types";
import styles from "./ProductTile.module.css";

type ProductTileProps = {
  product: Product;
};

export function ProductTile({ product }: ProductTileProps) {
  const [imageState, setImageState] = useState<"loading" | "loaded" | "error">(
    "loading",
  );

  return (
    <article className={styles.tile} data-testid="product-tile">
      <div className={styles.imageWrap}>
        {imageState !== "loaded" ? (
          <div
            className={styles.placeholder}
            aria-hidden={imageState === "loading"}
          >
            {imageState === "error" ? "Image unavailable" : null}
          </div>
        ) : null}
        {imageState !== "error" ? (
          <Image
            className={
              imageState === "loaded" ? styles.image : styles.imageHidden
            }
            src={product.imageUrl}
            alt={product.imageAlt}
            width={320}
            height={320}
            loading="lazy"
            onLoad={() => setImageState("loaded")}
            onError={() => setImageState("error")}
          />
        ) : null}
        {imageState === "loading" ? (
          <span className={styles.srOnly}>Loading image</span>
        ) : null}
      </div>
      <h2 className={styles.title}>{product.title}</h2>
      <p className={styles.price}>${product.price.toFixed(2)}</p>
      <StarRating rate={product.ratingRate} count={product.ratingCount} />
      <Button
        className={styles.cartButton}
        aria-label={`Add to Cart, ${product.title}`}
      >
        Add to Cart
      </Button>
    </article>
  );
}
