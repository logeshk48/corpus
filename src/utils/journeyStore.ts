import { useSyncExternalStore } from 'react';

// Which screen the getting-started tour wants you on next, shared with the tab bar (for its dot)
let next: string | null = null;
const listeners = new Set<() => void>();

export function setJourneyNext(route: string | null) {
  if (route === next) return;
  next = route;
  listeners.forEach((l) => l());
}

export function useJourneyNext() {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    () => next,
    () => next,
  );
}
