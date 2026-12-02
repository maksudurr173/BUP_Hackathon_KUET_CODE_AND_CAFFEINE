"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { gridwiseApi } from "@/lib/api/client";
import { normalizeError } from "@/lib/api/errors";
import { SecurityEvent } from "@/types/gridwise";

export default function SecurityEventsPage() {
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    gridwiseApi
      .securityEvents()
      .then((res) => setEvents(res.events))
      .catch((err) => setError(normalizeError(err)));
  }, []);

  return (
    <AppShell>
      <h1 className="font-display text-2xl font-bold mb-2">Security Events</h1>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
        Sanitized audit events from <code>GET /security/events</code> (Admin role only).
      </p>

      {error ? (
        <div className="p-4 rounded-xl border border-[#A8443B]/40 bg-[#A8443B]/10 text-sm text-[#A8443B]">
          {error}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#172126] p-8 text-center text-sm text-slate-500">
          No security events recorded in this backend session.
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#172126] overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3">Time</th>
                <th className="p-3">Severity</th>
                <th className="p-3">Component</th>
                <th className="p-3">Reason</th>
                <th className="p-3">Action</th>
                <th className="p-3">Req ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {events.map((ev, idx) => (
                <tr key={`${ev.request_id}-${idx}`}>
                  <td className="p-3 text-xs whitespace-nowrap">
                    {new Date(ev.timestamp).toLocaleString()}
                  </td>
                  <td className="p-3 font-medium">{ev.severity}</td>
                  <td className="p-3">{ev.component}</td>
                  <td className="p-3">{ev.reason}</td>
                  <td className="p-3">{ev.action}</td>
                  <td className="p-3 font-mono text-xs">{ev.request_id}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AppShell>
  );
}
