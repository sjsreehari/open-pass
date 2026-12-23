"use client";

import { useSyncExternalStore } from "react";

// Nobody signs in, so the closest thing to "this is me" is the name typed into
// our own form in this tab. Everyone else came by a link, and gets an invitation
// to make their own. It never leaves the browser.
const KEY = "open-pass-typed";
const listeners = new Set<() => void>();
const typed = () => {
  try { return sessionStorage.getItem(KEY); } catch { return null; }
};

export function remember(login: string) {
  try { sessionStorage.setItem(KEY, login.toLowerCase()); } catch { /* private windows may refuse: they're treated as visitors */ }
  listeners.forEach((l) => l());
}

/** True for someone looking at another person's page. */
export const useVisitor = (login: string) =>
  useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => typed() !== login.toLowerCase(), () => true);
