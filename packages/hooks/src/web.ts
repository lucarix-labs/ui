import { useMemo, useSyncExternalStore } from "react";

function createMediaStore(query: string | undefined) {
  let media: MediaQueryList | undefined;

  function getMedia() {
    if (
      query !== undefined &&
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function"
    ) {
      media ??= window.matchMedia(query);
    }
    return media;
  }

  return {
    getSnapshot: () => getMedia()?.matches ?? false,
    subscribe(onChange: () => void) {
      const media = getMedia();
      media?.addEventListener("change", onChange);
      return () => media?.removeEventListener("change", onChange);
    },
  };
}

export function useMediaQuery(
  query: string | undefined,
  serverMatch = false,
): boolean {
  const store = useMemo(() => createMediaStore(query), [query]);
  return useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    () => query !== undefined && serverMatch,
  );
}

export function useReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}
