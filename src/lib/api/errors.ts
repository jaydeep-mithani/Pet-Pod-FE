export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: string[];
  readonly data: unknown;
  /** Machine-readable reason some endpoints add, e.g. "BLOCKED". */
  readonly code: string | undefined;

  constructor(status: number, message: string, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
    this.fieldErrors = extractFieldErrors(data);
    this.code = extractCode(data);
  }
}

function extractCode(data: unknown): string | undefined {
  if (!data || typeof data !== "object") return undefined;
  const code = (data as { code?: unknown }).code;
  return typeof code === "string" ? code : undefined;
}

function extractFieldErrors(data: unknown): string[] {
  if (!data || typeof data !== "object") return [];
  const maybe = (data as { message?: unknown }).message;
  if (Array.isArray(maybe))
    return maybe.filter((m): m is string => typeof m === "string");
  return [];
}
