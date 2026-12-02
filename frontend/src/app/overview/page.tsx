"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Sliders } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { loadActiveRun } from "@/lib/storage";
import { StoredScenarioRun } from "@/types/gridwise";

export default function OverviewPage() {
  const [run, setRun] = useState<StoredScenarioRun | null>(null);

  useEffect(() => {
    setRun(loadActiveRun());
  }, []);

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl font-bold">Operational Overview</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Verified metrics from your most recent optimization run.
          </p>
        </div>
        <Link
          href="/optimize"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#149E9A] hover:bg-[#0F8581] text-white text-sm font-medium"
        >
          <Sliders className="w-4 h-4" /> New Optimization
        </Link>
      </div>

      {!run ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#172126] p-12 text-center">
          <h2 className="font-display text-lg font-semibold mb-2">No Verified Optimization Yet</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-6">
            GridWise displays only verified solver results—never fabricated telemetry. Configure a
            24-hour campus scenario to generate your first dispatch plan.
          </p>
          <Link
            href="/optimize"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#149E9A] hover:bg-[#0F8581] text-white text-sm font-medium"
          >
            Create Scenario <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#172126] p-5">
              <p className="text-xs text-slate-500">Total Grid Energy</p>
              <p className="font-display text-2xl font-bold tabular-nums mt-1">
                {run.result.total_grid_kwh.toFixed(1)} <span className="text-xs font-normal">kWh</span>
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#172126] p-5">
              <p className="text-xs text-slate-500">Total Electricity Cost</p>
              <p className="font-display text-2xl font-bold tabular-nums mt-1 text-[#E5A93D]">
                {run.result.total_cost_bdt.toFixed(2)} <span className="text-xs font-normal">BDT</span>
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#172126] p-5">
              <p className="text-xs text-slate-500">Peak Grid Import</p>
              <p className="font-display text-2xl font-bold tabular-nums mt-1">
                {run.result.peak_grid_kwh.toFixed(1)} <span className="text-xs font-normal">kWh</span>
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#172126] p-5">
              <p className="text-xs text-slate-500">Verification Status</p>
              <p className="font-display text-lg font-semibold mt-1 inline-flex items-center gap-1.5 text-[#149E9A]">
                <CheckCircle2 className="w-5 h-5" /> Verified
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#172126] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs text-slate-500">Latest Scenario: {run.result.scenario_id}</p>
              <p className="text-sm mt-1">{run.result.plan_summary}</p>
            </div>
            <Link
              href="/results"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#149E9A] hover:underline shrink-0"
            >
              Inspect Full Results <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </AppShell>
  );
}
