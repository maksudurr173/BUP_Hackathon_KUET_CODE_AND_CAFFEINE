"use client";

import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { HourlyInputRow, HourlyPlanEntry } from "@/types/gridwise";

interface Props {
  hours: HourlyInputRow[];
  plan: HourlyPlanEntry[];
}

export function ResultsCharts({ hours, plan }: Props) {
  const merged = plan.map((p) => {
    const inp = hours.find((h) => h.hour === p.hour);
    return {
      hour: `${String(p.hour).padStart(2, "0")}:00`,
      demand: inp?.demand_kwh ?? 0,
      solarUsed: p.solar_used_kwh,
      gridImport: p.grid_kwh,
      batterySoc: p.battery_energy_after_kwh,
      tariff: inp?.tariff_bdt_per_kwh ?? 0,
    };
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#172126] p-5">
        <h3 className="font-display text-sm font-semibold mb-4">
          24-Hour Dispatch: Demand, Solar & Grid Import (kWh)
        </h3>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={merged}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
              <XAxis dataKey="hour" tick={{ fontSize: 11 }} interval={3} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="demand" name="Demand" stroke="#94a3b8" fill="#94a3b8" fillOpacity={0.12} />
              <Area type="monotone" dataKey="gridImport" name="Grid Import" stroke="#149E9A" fill="#149E9A" fillOpacity={0.25} />
              <Area type="monotone" dataKey="solarUsed" name="Solar Used" stroke="#E5A93D" fill="#E5A93D" fillOpacity={0.3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#172126] p-5">
        <h3 className="font-display text-sm font-semibold mb-4">
          Battery State of Charge (kWh) & Electricity Tariff (BDT/kWh)
        </h3>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={merged}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
              <XAxis dataKey="hour" tick={{ fontSize: 11 }} interval={3} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="batterySoc" name="Battery SoC (kWh)" fill="#149E9A" radius={[3, 3, 0, 0]} />
              <Bar dataKey="tariff" name="Tariff (BDT/kWh)" fill="#E5A93D" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
