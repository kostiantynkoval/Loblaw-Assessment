import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

class MockIntersectionObserver implements IntersectionObserver {
  readonly root = null;
  readonly rootMargin = "";
  readonly thresholds = [];

  constructor(callback: IntersectionObserverCallback) {
    void callback;
  }

  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}

vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);

vi.mock("next/image", () => ({
  default: function MockImage({
    alt,
    src,
    loading,
  }: {
    alt: string;
    src: string;
    loading?: "lazy" | "eager";
  }) {
    // Test double for next/image.
    // eslint-disable-next-line @next/next/no-img-element
    return <img alt={alt} src={src} loading={loading} />;
  },
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
});
