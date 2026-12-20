import type { LoginFormValues } from "@public/features/login/schema";
import {
  API_BASE_URL,
  ApiError,
  extractErrorCode,
  extractErrorMessage,
  parseErrorBody,
} from "@shared/lib/http-base";
import type { AuthTokensResponse } from "@shared/types/auth";

export async function loginAdmin(
  values: LoginFormValues,
): Promise<AuthTokensResponse> {
  const res = await fetch(`${API_BASE_URL}/api/v1/auth/admin/login`, {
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
