"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Download, Sliders } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EnergyFlowDiagram } from "@/components/EnergyFlowDiagram";
import { ResultsCharts } from "@/components/ResultsCharts";
import { loadActiveRun } from "@/lib/storage";
import { StoredScenarioRun } from "@/types/gridwise";

export default function ResultsPage() {
  const [run, setRun] = useState<StoredScenarioRun | null>(null);
  const [selectedHour, setSelectedHour] = useState(12);

  useEffect(() => {
    setRun(loadActiveRun());
  }, []);

  const exportJson = () => {
    if (!run) return;
    const blob = new Blob([JSON.stringify(run, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${run.result.scenario_id}-results.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!run) {
    return (
      <AppShell>
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center">
          <h1 className="font-display text-lg font-semibold mb-2">No Results Available</h1>
          <p className="text-sm text-slate-500 mb-6">
            Run an optimization scenario first to inspect the 24-hour verified schedule.
          </p>
          <Link
            href="/optimize"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#149E9A] text-white text-sm font-medium"
          >
            <Sliders className="w-4 h-4" /> Open Workspace
          </Link>
        </div>
      </AppShell>
    );
  }

  const { input, result } = run;
  const totalSolarUsed = result.hourly_plan.reduce((acc, p) => acc + p.solar_used_kwh, 0);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#149E9A] mb-1">
              <CheckCircle2 className="w-4 h-4" /> Independently Verified by Backend Replay
            </div>
            <h1 className="font-display text-2xl font-bold">
              Results — {result.scenario_id}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">{result.plan_summary}</p>
          </div>
          <button
            type="button"
            onClick={exportJson}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Download className="w-4 h-4" /> Export JSON
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#172126] p-4">
            <p className="text-xs text-slate-500">Total Grid Import</p>
            <p className="font-display text-2xl font-bold tabular-nums mt-1">
              {result.total_grid_kwh.toFixed(2)} <span className="text-xs font-normal">kWh</span>
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#172126] p-4">
            <p className="text-xs text-slate-500">Total Cost</p>
            <p className="font-display text-2xl font-bold tabular-nums mt-1 text-[#E5A93D]">
              {result.total_cost_bdt.toFixed(2)} <span className="text-xs font-normal">BDT</span>
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#172126] p-4">
            <p className="text-xs text-slate-500">Peak Grid Usage</p>
            <p className="font-display text-2xl font-bold tabular-nums mt-1">
              {result.peak_grid_kwh.toFixed(2)} <span className="text-xs font-normal">kWh</span>
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#172126] p-4">
            <p className="text-xs text-slate-500">Solar Utilized</p>
            <p className="font-display text-2xl font-bold tabular-nums mt-1 text-[#149E9A]">
              {totalSolarUsed.toFixed(2)} <span className="text-xs font-normal">kWh</span>
            </p>
          </div>
        </div>

        {/* Interactive Energy Flow */}
        <EnergyFlowDiagram
          hour={selectedHour}
          onHourChange={setSelectedHour}
          inputRow={input.hours[selectedHour]}
          planRow={result.hourly_plan[selectedHour]}
          batteryCapacity={input.battery.capacity_kwh}
        />

        {/* Charts */}
        <ResultsCharts hours={input.hours} plan={result.hourly_plan} />

        {/* Directive Interpretation */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#172126] p-5">
          <h2 className="font-display text-base font-semibold mb-3">Directive Interpretation</h2>
          {result.directive_interpretation.length === 0 ? (
            <p className="text-sm text-slate-500">No operator notes were submitted for this scenario.</p>
          ) : (
            <div className="space-y-3">
              {result.directive_interpretation.map((d, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-medium">&ldquo;{d.original_note}&rdquo;</p>
                    <p className="text-xs text-slate-500 mt-0.5">{d.explanation}</p>
                  </div>
                  <span
                    className={`self-start sm:self-center text-xs font-medium px-2.5 py-1 rounded-full ${
                      d.applies
                        ? "bg-[#149E9A]/15 text-[#149E9A]"
                        : "bg-slate-200 dark:bg-slate-800 text-slate-500"
                    }`}
                  >
                    {d.directive_type} ({d.applies ? "Active" : "Not Applied"})
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 24-Hour Schedule Table */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#172126] p-5">
          <h2 className="font-display text-base font-semibold mb-3">Verified 24-Hour Schedule</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left tabular-nums">
              <thead className="text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2 pr-3">Hour</th>
                  <th className="py-2 px-3">Grid (kWh)</th>
                  <th className="py-2 px-3">Solar Used (kWh)</th>
                  <th className="py-2 px-3">Battery Action</th>
                  <th className="py-2 px-3">Battery Δ (kWh)</th>
                  <th className="py-2 pl-3">SoC After (kWh)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {result.hourly_plan.map((row) => (
                  <tr key={row.hour}>
                    <td className="py-2 pr-3 font-medium">{String(row.hour).padStart(2, "0")}:00</td>
                    <td className="py-2 px-3">{row.grid_kwh.toFixed(2)}</td>
                    <td className="py-2 px-3">{row.solar_used_kwh.toFixed(2)}</td>
                    <td className="py-2 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-medium ${
                          row.battery_action === "charge"
                            ? "bg-[#149E9A]/15 text-[#149E9A]"
                            : row.battery_action === "discharge"
                            ? "bg-[#E5A93D]/20 text-[#E5A93D]"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                        }`}
                      >
                        {row.battery_action}
                      </span>
                    </td>
                    <td className="py-2 px-3">{row.battery_kwh.toFixed(2)}</td>
                    <td className="py-2 pl-3">{row.battery_energy_after_kwh.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
