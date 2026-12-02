"use client";

import React from "react";
import { BatteryCharging, Building2, Sun, Zap } from "lucide-react";
import { HourlyInputRow, HourlyPlanEntry } from "@/types/gridwise";

interface Props {
  hour: number;
  onHourChange: (h: number) => void;
  inputRow: HourlyInputRow;
  planRow: HourlyPlanEntry;
  batteryCapacity: number;
}

export function EnergyFlowDiagram({
  hour,
  onHourChange,
  inputRow,
  planRow,
  batteryCapacity,
}: Props) {
  const socPct = Math.min(100, Math.max(0, (planRow.battery_energy_after_kwh / batteryCapacity) * 100));

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#172126] p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="font-display text-base font-semibold">Interactive Hourly Energy Flow</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Scrub across hours 00:00–23:00 to inspect verified power dispatch.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-display text-sm font-semibold tabular-nums px-2.5 py-1 rounded bg-[#149E9A]/15 text-[#149E9A]">
            Hour {String(hour).padStart(2, "0")}:00
          </span>
          <input
            type="range"
            min={0}
            max={23}
            value={hour}
            onChange={(e) => onHourChange(Number(e.target.value))}
            aria-label="Select hour"
            className="w-36 accent-[#149E9A]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-[#E5A93D] mb-2">
            <Sun className="w-4 h-4" /> Solar Used
          </div>
          <p className="font-display text-2xl font-semibold tabular-nums">
            {planRow.solar_used_kwh.toFixed(1)} <span className="text-xs font-normal">kWh</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Available: {inputRow.solar_kwh.toFixed(1)} kWh
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-[#149E9A] mb-2">
            <Zap className="w-4 h-4" /> Grid Import
          </div>
          <p className="font-display text-2xl font-semibold tabular-nums">
            {planRow.grid_kwh.toFixed(1)} <span className="text-xs font-normal">kWh</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Tariff: {inputRow.tariff_bdt_per_kwh.toFixed(2)} BDT/kWh
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-500 mb-2">
            <BatteryCharging className="w-4 h-4" /> Battery ({planRow.battery_action})
          </div>
          <p className="font-display text-2xl font-semibold tabular-nums">
            {planRow.battery_kwh.toFixed(1)} <span className="text-xs font-normal">kWh</span>
          </p>
          <div className="mt-2 h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-[#149E9A]" style={{ width: `${socPct}%` }} />
          </div>
          <p className="text-xs text-slate-500 mt-1">
            SoC after hour: {planRow.battery_energy_after_kwh.toFixed(1)} / {batteryCapacity} kWh
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-300 mb-2">
            <Building2 className="w-4 h-4" /> Campus Demand
          </div>
          <p className="font-display text-2xl font-semibold tabular-nums">
            {inputRow.demand_kwh.toFixed(1)} <span className="text-xs font-normal">kWh</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">100% met via verified dispatch</p>
        </div>
      </div>
    </div>
  );
}
