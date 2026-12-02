export class ApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code = "API_ERROR") {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export function normalizeError(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 401) return "Authentication required. Check backend credentials.";
    if (err.status === 403) return "Access denied for your role.";
    if (err.status === 422) return `Validation or solver infeasibility: ${err.message}`;
    if (err.status === 429) return "Rate limit reached. Please wait a moment before retrying.";
    return err.message;
  }
  if (err instanceof Error) {
    if (err.name === "AbortError") return "Request timed out while contacting the GridWise API.";
    return err.message;
  }
  return "An unexpected error occurred.";
}
