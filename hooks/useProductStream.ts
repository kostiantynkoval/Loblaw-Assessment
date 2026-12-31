"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchProductStream } from "@/lib/fetchProducts";

export function useProductStream(appliedCategory: string | null) {
  return useQuery({
    queryKey: ["products", appliedCategory],
    queryFn: () => fetchProductStream(appliedCategory),
  });
}
