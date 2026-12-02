"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Play, RotateCcw } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { gridwiseApi } from "@/lib/api/client";
import { normalizeError } from "@/lib/api/errors";
import { SAMPLE_SCENARIOS } from "@/lib/samples";
import { saveRunToHistory } from "@/lib/storage";
import { UIScenarioInput } from "@/types/gridwise";

export default function OptimizeWorkspacePage() {
  const router = useRouter();
  const [scenario, setScenario] = useState<UIScenarioInput>(() =>
    structuredClone(SAMPLE_SCENARIOS[0].data)
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateHour = (
    hour: number,
    field: "demand_kwh" | "solar_kwh" | "tariff_bdt_per_kwh",
    value: string
  ) => {
    const num = Math.max(0, Number(value) || 0);
    setScenario((prev) => ({
      ...prev,
      hours: prev.hours.map((row) => (row.hour === hour ? { ...row, [field]: num } : row)),
    }));
  };

  const updateBattery = (field: keyof UIScenarioInput["battery"], value: string) => {
    const num = Math.max(0, Number(value) || 0);
    setScenario((prev) => ({
      ...prev,
      battery: { ...prev.battery, [field]: num },
    }));
  };

  const updateNote = (index: number, value: string) => {
    setScenario((prev) => {
      const notes = [...prev.operator_notes];
      while (notes.length < 3) notes.push("");
      notes[index] = value;
      return { ...prev, operator_notes: notes };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    if (scenario.battery.minimum_energy_kwh > scenario.battery.capacity_kwh) {
      setError("Minimum battery reserve cannot exceed battery capacity.");
      return;
    }
    if (
      scenario.battery.initial_energy_kwh < scenario.battery.minimum_energy_kwh ||
      scenario.battery.initial_energy_kwh > scenario.battery.capacity_kwh
    ) {
      setError("Initial battery energy must be between minimum reserve and capacity.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await gridwiseApi.optimizeEnergy(scenario);
      saveRunToHistory({
        id: `${result.scenario_id}-${Date.now()}`,
        timestamp: new Date().toISOString(),
        input: scenario,
        result,
      });
      router.push("/results");
    } catch (err) {
      setError(normalizeError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const notes = [0, 1, 2].map((i) => scenario.operator_notes[i] ?? "");

  return (
    <AppShell>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Optimization Workspace</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Configure 24-hour campus load, solar availability, battery limits, and up to 3 operator directives.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_SCENARIOS.map((s) => (
              <button
                key={s.name}
                type="button"
                onClick={() => {
                  setScenario(structuredClone(s.data));
                  setError(null);
                }}
                className="px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Load: {s.name}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setScenario(structuredClone(SAMPLE_SCENARIOS[0].data))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 p-4 rounded-xl border border-[#A8443B]/40 bg-[#A8443B]/10 text-[#A8443B] dark:text-red-300 text-sm"
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Scenario ID & Battery Config */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#172126] p-5 space-y-4">
            <h2 className="font-display text-base font-semibold">Scenario Metadata</h2>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Scenario ID</label>
              <input
                type="text"
                value={scenario.scenario_id}
                onChange={(e) => setScenario((p) => ({ ...p, scenario_id: e.target.value }))}
                required
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
              />
            </div>
            <div className="space-y-3 pt-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Operator Directives (Max 3)
              </h3>
              {notes.map((note, idx) => (
                <input
                  key={idx}
                  type="text"
                  value={note}
                  onChange={(e) => updateNote(idx, e.target.value)}
                  placeholder={
                    idx === 0
                      ? "e.g., Keep at least 60 kWh in the battery from 18:00 to 21:00."
                      : idx === 1
                      ? "e.g., Reduce solar availability by 50% between 1 PM and 4 PM."
                      : "e.g., Limit grid import to 150 kWh from 17:00 to 21:00."
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
                />
              ))}
            </div>
          </div>

          <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#172126] p-5">
            <h2 className="font-display text-base font-semibold mb-4">Battery Storage Configuration</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {[
                { key: "capacity_kwh", label: "Capacity (kWh)" },
                { key: "initial_energy_kwh", label: "Initial Energy (kWh)" },
                { key: "minimum_energy_kwh", label: "Minimum Reserve (kWh)" },
                { key: "max_charge_kwh_per_hour", label: "Max Charge (kWh/h)" },
                { key: "max_discharge_kwh_per_hour", label: "Max Discharge (kWh/h)" },
              ].map(({ key, label }) => (
                <div key={key}>
                  <label className="block text-xs font-medium text-slate-500 mb-1">{label}</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={scenario.battery[key as keyof UIScenarioInput["battery"]]}
                    onChange={(e) =>
                      updateBattery(key as keyof UIScenarioInput["battery"], e.target.value)
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-sm tabular-nums"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 24-Hour Table */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#172126] p-5">
          <h2 className="font-display text-base font-semibold mb-4">24-Hour Energy & Tariff Profile</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2 pr-4">Hour</th>
                  <th className="py-2 px-2">Demand (kWh)</th>
                  <th className="py-2 px-2">Solar Available (kWh)</th>
                  <th className="py-2 pl-2">Tariff (BDT/kWh)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {scenario.hours.map((row) => (
                  <tr key={row.hour}>
                    <td className="py-1.5 pr-4 font-display tabular-nums font-medium">
                      {String(row.hour).padStart(2, "0")}:00
                    </td>
                    <td className="py-1.5 px-2">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        value={row.demand_kwh}
                        onChange={(e) => updateHour(row.hour, "demand_kwh", e.target.value)}
                        className="w-28 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-transparent tabular-nums"
                      />
                    </td>
                    <td className="py-1.5 px-2">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        value={row.solar_kwh}
                        onChange={(e) => updateHour(row.hour, "solar_kwh", e.target.value)}
                        className="w-28 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-transparent tabular-nums"
                      />
                    </td>
                    <td className="py-1.5 pl-2">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        value={row.tariff_bdt_per_kwh}
                        onChange={(e) => updateHour(row.hour, "tariff_bdt_per_kwh", e.target.value)}
                        className="w-28 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-transparent tabular-nums"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#149E9A] hover:bg-[#0F8581] disabled:opacity-60 text-white font-medium transition-colors"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Solving & Verifying...
              </>
            ) : (
              <>
                <Play className="w-4 h-4" /> Run Optimization
              </>
            )}
          </button>
        </div>
      </form>
    </AppShell>
  );
}
