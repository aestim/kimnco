import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// False in the prerendered HTML and in the first client render, true right after.
// Anything the HTML can't know at build time (query string, hash, today's date)
// has to wait for this, or React finds a mismatch and rebuilds the whole page.
export const useHydrated = () =>
  useSyncExternalStore(subscribe, () => true, () => false);
