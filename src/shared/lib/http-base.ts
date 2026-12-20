export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8082"
).replace(/\/+$/, "");

export interface ApiErrorBody {
  error?: string | { code?: string; message?: string };
  message?: string;
}

export class ApiError extends Error {
  status: number;
  code: string | null;
  body: ApiErrorBody | null;

  constructor(
    status: number,
    message: string,
    body: ApiErrorBody | null = null,
    code: string | null = null,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.body = body;
  }
}

export async function parseErrorBody(
  res: Response,
): Promise<ApiErrorBody | null> {
  try {
    return (await res.json()) as ApiErrorBody;
  } catch {
    return null;
  }
}

export function extractErrorMessage(
  body: ApiErrorBody | null,
  fallback: string,
): string {
  if (!body) return fallback;
  if (typeof body.error === "string" && body.error.trim()) {
    return body.error;
  }
  if (
    typeof body.error === "object" &&
    body.error !== null &&
    typeof body.error.message === "string" &&
    body.error.message.trim()
  ) {
    return body.error.message;
  }
  if (typeof body.message === "string" && body.message.trim()) {
    return body.message;
  }
  return fallback;
}

export function extractErrorCode(body: ApiErrorBody | null): string | null {
  if (
    body &&
    typeof body.error === "object" &&
    body.error !== null &&
    typeof body.error.code === "string"
  ) {
    return body.error.code;
  }
  return null;
}
