import { ListingErrorBoundary } from "@/components/ListingErrorBoundary";
import { ProductListingPage } from "@/components/ProductListingPage";

export default function Home() {
  return (
    <ListingErrorBoundary>
      <ProductListingPage />
    </ListingErrorBoundary>
  );
}
