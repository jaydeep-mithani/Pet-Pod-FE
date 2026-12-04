import "@testing-library/jest-dom";

// The API client reads this at import time; tests point it at a fake origin
// and mock fetch, so no request ever leaves the process.
process.env.NEXT_PUBLIC_API_BASE_URL = "http://api.test";

// jsdom has no matchMedia; the motion provider (prefers-reduced-motion) and
// the vibe layers query it. Every query reports "no match".
if (typeof window !== "undefined" && !window.matchMedia) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string): MediaQueryList => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}
