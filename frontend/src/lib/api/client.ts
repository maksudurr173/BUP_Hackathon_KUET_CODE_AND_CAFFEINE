import {
  OptimizeResponse,
  SecurityEvent,
  SystemStatusResponse,
  UIScenarioInput,
} from "@/types/gridwise";
import { toBackendOptimizeRequest } from "./adapters";
import { ENDPOINTS } from "./endpoints";
import { ApiError } from "./errors";

async function requestJson<T>(url: string, init?: RequestInit, timeoutMs = 15000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers || {}),
      },
    });

    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg =
        typeof body?.detail === "string"
          ? body.detail
          : Array.isArray(body?.detail)
          ? body.detail.map((d: { msg?: string }) => d.msg).join("; ")
          : `Request failed with status ${res.status}`;
      throw new ApiError(msg, res.status);
    }
    return body as T;
  } finally {
    clearTimeout(timer);
  }
}

export const gridwiseApi = {
  health: () => requestJson<{ status: string }>(ENDPOINTS.health, { method: "GET" }, 5000),

  optimizeEnergy: (input: UIScenarioInput) =>
    requestJson<OptimizeResponse>(
      ENDPOINTS.optimize,
      {
        method: "POST",
        body: JSON.stringify(toBackendOptimizeRequest(input)),
      },
      25000
    ),

  systemStatus: () => requestJson<SystemStatusResponse>(ENDPOINTS.systemStatus, { method: "GET" }),

  securityEvents: () =>
    requestJson<{ events: SecurityEvent[] }>(ENDPOINTS.securityEvents, { method: "GET" }),
};
