export type ApiErrorBody = {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
};

export class ApiError extends Error {
  readonly code: string;
  readonly details?: unknown;
  readonly status: number;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://localhost:3000";

export async function apiRequest<TResponse>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<TResponse> {
  const headers = new Headers(options.headers ?? {});

  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const fallbackMessage = `Request failed with status ${response.status}`;

    try {
      const body = (await response.json()) as Partial<ApiErrorBody>;
      const error = body.error;
      throw new ApiError(
        response.status,
        error?.code ?? "UNKNOWN_ERROR",
        error?.message ?? fallbackMessage,
        error?.details,
      );
    } catch (parseError) {
      if (parseError instanceof ApiError) {
        throw parseError;
      }
      throw new ApiError(response.status, "UNKNOWN_ERROR", fallbackMessage);
    }
  }

  return (await response.json()) as TResponse;
}
