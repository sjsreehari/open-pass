"use client";

import { useSyncExternalStore } from "react";
import { DARK_KEY } from "@/lib/config";

// The site is light until someone switches it to dark, whatever their system does.
// The choice stays in this browser, and layout.tsx reads it before the page is drawn.
const listeners = new Set<() => void>();
const read = () => "dark" in document.documentElement.dataset;

export function setDark(on: boolean) {
  document.documentElement.toggleAttribute("data-dark", on);
  try { localStorage.setItem(DARK_KEY, on ? "yes" : "no"); } catch { /* a private window may refuse, and then it lasts as long as the page */ }
  listeners.forEach((l) => l());
}
export const useDark = () => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, read, () => false);
