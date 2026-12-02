"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { deleteRunFromHistory, loadHistory, setActiveRun } from "@/lib/storage";
import { StoredScenarioRun } from "@/types/gridwise";

export default function ScenariosPage() {
  const router = useRouter();
  const [runs, setRuns] = useState<StoredScenarioRun[]>([]);

  useEffect(() => {
    setRuns(loadHistory());
  }, []);

  const openRun = (run: StoredScenarioRun) => {
    setActiveRun(run);
    router.push("/results");
  };

  const removeRun = (id: string) => {
    setRuns(deleteRunFromHistory(id));
  };

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold">Saved Scenarios</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Stored locally in this browser (device-local history).
        </p>
      </div>

      {runs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-sm text-slate-500">
          No local scenarios saved yet.
        </div>
      ) : (
        <div className="space-y-3">
          {runs.map((run) => (
            <div
              key={run.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#172126] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <p className="font-display font-semibold">{run.result.scenario_id}</p>
                <p className="text-xs text-slate-500">
                  {new Date(run.timestamp).toLocaleString()} • {run.result.total_cost_bdt.toFixed(2)}{" "}
                  BDT • {run.result.total_grid_kwh.toFixed(1)} kWh grid
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openRun(run)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#149E9A] text-white text-xs font-medium"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Open
                </button>
                <button
                  type="button"
                  onClick={() => removeRun(run.id)}
                  aria-label="Delete scenario"
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-[#A8443B] hover:bg-[#A8443B]/10"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
