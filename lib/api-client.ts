import { z } from "zod";

export class ApiError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function fetchJson<T>(
  url: string,
  schema: z.ZodType<T>,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json", ...init?.headers },
    ...init,
  });

  if (!response.ok) {
    let code = "UNKNOWN_ERROR";
    let message = "errors.unknown";
    try {
      const body = (await response.json()) as { code?: string; message?: string };
      code = body.code ?? code;
      message = body.message ?? message;
    } catch {
      // keep defaults
    }
    throw new ApiError(code, message, response.status);
  }

  const json: unknown = await response.json();
  return schema.parse(json);
}

export const apiClient = {
  _fetchJson: fetchJson,
};
