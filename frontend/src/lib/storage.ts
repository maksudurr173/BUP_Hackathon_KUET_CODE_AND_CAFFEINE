import { StoredScenarioRun } from "@/types/gridwise";

const HISTORY_KEY = "gridwise_scenario_history_v1";
const ACTIVE_RUN_KEY = "gridwise_active_run_v1";

export function loadHistory(): StoredScenarioRun[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as StoredScenarioRun[]) : [];
  } catch {
    return [];
  }
}

export function saveRunToHistory(run: StoredScenarioRun): void {
  if (typeof window === "undefined") return;
  try {
    const existing = loadHistory().filter((r) => r.id !== run.id);
    const updated = [run, ...existing].slice(0, 30);
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    window.localStorage.setItem(ACTIVE_RUN_KEY, JSON.stringify(run));
  } catch {
    // Gracefully ignore storage quota / private mode failures
  }
}

export function deleteRunFromHistory(id: string): StoredScenarioRun[] {
  if (typeof window === "undefined") return [];
  try {
    const updated = loadHistory().filter((r) => r.id !== id);
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

export function loadActiveRun(): StoredScenarioRun | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ACTIVE_RUN_KEY);
    return raw ? (JSON.parse(raw) as StoredScenarioRun) : loadHistory()[0] ?? null;
  } catch {
    return null;
  }
}

export function setActiveRun(run: StoredScenarioRun): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ACTIVE_RUN_KEY, JSON.stringify(run));
  } catch {
    // ignore
  }
}
