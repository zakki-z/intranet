"use client";

import { differenceInCalendarDays, parseISO } from "date-fns";
import { useSyncExternalStore } from "react";
import { now, shiftDates, todayKey } from "@/lib/dates";
import { normaliseMatrix } from "@/lib/permissions";
import { seedState, STATE_VERSION, type DemoState } from "./state";

const STORAGE_KEY = "penrose-intranet-demo";

let state: DemoState | null = null;
const listeners = new Set<() => void>();

function read(): DemoState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState;
      if (parsed.version === STATE_VERSION) {
        // Reopened on a later day: move the whole timeline forward.
        const gap = differenceInCalendarDays(now(), parseISO(parsed.seededOn));
        const shifted = gap > 0 ? { ...shiftDates(parsed, gap), seededOn: todayKey() } : parsed;
        return { ...shifted, permissions: normaliseMatrix(shifted.permissions) };
      }
    }
  } catch {
    // Corrupt or unavailable storage: fall through to a fresh seed.
  }
  return seedState();
}

function write(next: DemoState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked (private mode). The demo keeps working in memory.
  }
}

function emit() {
  for (const listener of listeners) listener();
}

function getSnapshot(): DemoState | null {
  if (state === null && typeof window !== "undefined") {
    state = read();
    write(state);
  }
  return state;
}

function getServerSnapshot(): DemoState | null {
  return null;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    state = read();
    emit();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const demoStore = {
  update(recipe: (draft: DemoState) => DemoState) {
    const current = getSnapshot();
    if (!current) return;
    state = recipe(current);
    write(state);
    emit();
  },
  reset() {
    state = seedState();
    write(state);
    emit();
  },
};

/** `null` during server render and hydration; the saved state afterwards. */
export function useDemoState(): DemoState | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
