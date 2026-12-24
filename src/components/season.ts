"use client";

import { useSyncExternalStore } from "react";
import { festive } from "@/lib/season";

const never = () => () => {};
/** Whether it is Christmas for whoever is looking. Pages may be made ahead of time, so they start out without it. */
export const useFestive = () => useSyncExternalStore(never, () => festive(), () => false);
