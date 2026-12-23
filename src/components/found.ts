"use client";

import { useSyncExternalStore } from "react";

// Whoever has found the hidden page finds it easily again: from then on the
// corner of every page stays a little folded. Only this browser knows.
const KEY = "open-pass-found";
const listeners = new Set<() => void>();
const read = () => {
  try { return localStorage.getItem(KEY) === "yes"; } catch { return false; }
};

export function markFound() {
  try { localStorage.setItem(KEY, "yes"); } catch { /* a private window may refuse, and then it stays a secret */ }
  listeners.forEach((l) => l());
}
export const useFound = () => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, read, () => false);
