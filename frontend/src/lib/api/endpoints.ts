export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || "http://127.0.0.1:8000";

export const ENDPOINTS = {
  health: `${API_BASE_URL}/health`,
  optimize: `${API_BASE_URL}/optimize-energy`,
  systemStatus: `${API_BASE_URL}/system/status`,
  securityEvents: `${API_BASE_URL}/security/events`,
} as const;
