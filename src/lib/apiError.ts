/**
 * Maps the errors Mongoose throws for bad client input onto proper HTTP
 * statuses. Without this, a typo'd priority or a malformed id surfaces as
 * "500 Could not update the task" and the client can't tell whose fault it is.
 */

export interface ApiFailure {
  status: number;
  message: string;
}

export function toApiError(err: any, fallbackMessage: string): ApiFailure {
  // Bad ObjectId, unparseable date, wrong type — all 400s, never 500s.
  if (err?.name === "CastError") {
    const field = err.path && err.path !== "_id" ? `${err.path}` : "id";
    return { status: 400, message: `Invalid value for ${field}.` };
  }

  if (err?.name === "ValidationError" && err.errors) {
    const firstKey = Object.keys(err.errors)[0];
    const first = firstKey ? err.errors[firstKey] : null;
    return { status: 400, message: first?.message || fallbackMessage };
  }

  // Unique index (e.g. two identical challenge completions at once).
  if (err?.code === 11000) {
    return { status: 409, message: "That already exists." };
  }

  return { status: 500, message: fallbackMessage };
}

/** True when a `YYYY-MM-DD` string is a real calendar date. */
export function isDayString(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function utcToday(): string {
  return new Date().toISOString().split("T")[0];
}
