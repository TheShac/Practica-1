import { useCallback, useSyncExternalStore } from "react";

export function useMediaQuery(query) {
  const subscribe = useCallback((avisar) => {
    const mq = window.matchMedia(query);
    mq.addEventListener("change", avisar);
    return () => mq.removeEventListener("change", avisar);
  }, [query]);

  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
}
