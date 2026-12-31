import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { ProductListingPage } from "@/components/ProductListingPage";
import { resetToastDedupe, toastQueue } from "@/lib/toastQueue";

export function renderListing(ui: ReactElement = <ProductListingPage />) {
  resetToastDedupe();
  toastQueue.clear();

  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        throwOnError: false,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  );
}
