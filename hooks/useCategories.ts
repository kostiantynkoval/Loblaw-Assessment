"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchCategories } from "@/lib/fetchCategories";

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });
}
