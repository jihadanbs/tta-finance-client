import {
  API_BASE_URL,
  ApiError,
  extractErrorCode,
  extractErrorMessage,
  parseErrorBody,
} from "@shared/lib/http-base";
import type { AuthTokensResponse } from "@shared/types/auth";
import type { LoginFormValues } from "./schema";

export async function loginOperational(
  values: LoginFormValues,
): Promise<AuthTokensResponse> {
  const res = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });

  if (!res.ok) {
    const body = await parseErrorBody(res);
    throw new ApiError(
      res.status,
      extractErrorMessage(body, "Email atau password salah."),
      body,
      extractErrorCode(body),
    );
  }

  return (await res.json()) as AuthTokensResponse;
}
