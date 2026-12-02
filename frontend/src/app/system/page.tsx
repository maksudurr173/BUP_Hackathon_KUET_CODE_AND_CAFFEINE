"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { gridwiseApi } from "@/lib/api/client";
import { normalizeError } from "@/lib/api/errors";
import { SystemStatusResponse } from "@/types/gridwise";

export default function SystemStatusPage() {
  const [data, setData] = useState<SystemStatusResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    gridwiseApi
      .systemStatus()
      .then(setData)
      .catch((err) => setError(normalizeError(err)));
  }, []);

  return (
    <AppShell>
      <h1 className="font-display text-2xl font-bold mb-2">System Status</h1>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
        Live operational diagnostics from <code>GET /system/status</code> (Operator & Admin).
      </p>

      {error && (
        <div className="p-4 rounded-xl border border-[#A8443B]/40 bg-[#A8443B]/10 text-sm text-[#A8443B]">
          {error}
        </div>
      )}

      {data && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { label: "Status", value: data.status },
            { label: "LLM Circuit Breaker", value: data.llm_circuit_breaker },
            { label: "Safe Mode", value: data.safe_mode ? "Enabled" : "Disabled" },
            { label: "Authentication", value: data.auth_enabled ? "Enforced" : "Dev Bypass" },
            { label: "Solver Engine", value: data.solver },
            { label: "Last Checked", value: new Date(data.timestamp).toLocaleString() },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#172126] p-4"
            >
              <p className="text-xs text-slate-500">{item.label}</p>
              <p className="font-display text-base font-semibold mt-1">{item.value}</p>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
