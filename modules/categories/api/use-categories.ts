"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import type { Category } from "@/modules/categories/types";
import type { CategoryInput } from "@/modules/categories/schemas/category.schema";

export const categoriesQueryKey = ["categories"] as const;

export function useCategories(
  options?: Omit<
    UseQueryOptions<Category[], Error, Category[], typeof categoriesQueryKey>,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: categoriesQueryKey,
    queryFn: () => apiClient.categories.list(),
    ...options,
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CategoryInput) => apiClient.categories.create(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: categoriesQueryKey });
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: CategoryInput }) =>
      apiClient.categories.update(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: categoriesQueryKey });
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.categories.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: categoriesQueryKey });
    },
  });
}
