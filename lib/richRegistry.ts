import type { ComponentType } from "react";
import { PromoBanner } from "@/components/PromoBanner";
import type { RichSlot, RichSlotType } from "@/lib/types";

export const richRegistry: Record<
  RichSlotType,
  ComponentType<{ slot: RichSlot }>
> = {
  "promo-banner": PromoBanner,
};
