import { z } from "zod";
import {
  categoryListSchema,
  categoryResponseSchema,
  type CategoryInput,
} from "@/modules/categories/schemas/category.schema";
import {
  affirmationListSchema,
  affirmationResponseSchema,
  type AffirmationInput,
  type UpdateAffirmationInput,
} from "@/modules/affirmations/schemas/affirmation.schema";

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
  categories: {
    list: () => fetchJson("/api/categories", categoryListSchema),
    create: (input: CategoryInput) =>
      fetchJson("/api/categories", categoryResponseSchema, {
        method: "POST",
        body: JSON.stringify(input),
      }),
    update: (id: string, input: CategoryInput) =>
      fetchJson(`/api/categories/${id}`, categoryResponseSchema, {
        method: "PATCH",
        body: JSON.stringify(input),
      }),
    remove: (id: string) =>
      fetchJson(`/api/categories/${id}`, z.object({ ok: z.literal(true) }), {
        method: "DELETE",
      }),
  },
  affirmations: {
    list: (categoryId: string) =>
      fetchJson(
        `/api/affirmations?categoryId=${encodeURIComponent(categoryId)}`,
        affirmationListSchema
      ),
    create: (input: AffirmationInput) =>
      fetchJson("/api/affirmations", affirmationResponseSchema, {
        method: "POST",
        body: JSON.stringify(input),
      }),
    update: (id: string, input: UpdateAffirmationInput) =>
      fetchJson(`/api/affirmations/${id}`, affirmationResponseSchema, {
        method: "PATCH",
        body: JSON.stringify(input),
      }),
    remove: (id: string) =>
      fetchJson(`/api/affirmations/${id}`, z.object({ ok: z.literal(true) }), {
        method: "DELETE",
      }),
  },
};
