import type { RichSlot } from "@/lib/types";

export const richSlots: RichSlot[] = [
  {
    id: "weekly-promo",
    type: "promo-banner",
    insertAfterRow: 2,
    props: {
      title: "This week’s flyer",
      body: "Save on featured picks.",
      ctaLabel: "See offers",
    },
  },
];
