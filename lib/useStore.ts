"use client";
import { useSyncExternalStore } from "react";
import { getState, subscribe } from "./store";
import type { DemoState } from "./types";

/** Estado del demo; null durante el render del servidor (los datos viven en el navegador). */
export function useDemo(): DemoState | null {
  return useSyncExternalStore(subscribe, getState, () => null);
}
