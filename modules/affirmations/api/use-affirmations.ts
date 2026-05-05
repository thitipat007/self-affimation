"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { categoriesQueryKey } from "@/modules/categories/api/use-categories";
import type { Affirmation } from "@/modules/affirmations/types";
import type {
  AffirmationInput,
  UpdateAffirmationInput,
} from "@/modules/affirmations/schemas/affirmation.schema";

export const affirmationsQueryKey = (categoryId: string) =>
  ["affirmations", categoryId] as const;

type AffirmationsKey = ReturnType<typeof affirmationsQueryKey>;

export function useAffirmations(
  categoryId: string,
  options?: Omit<
    UseQueryOptions<Affirmation[], Error, Affirmation[], AffirmationsKey>,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: affirmationsQueryKey(categoryId),
    queryFn: () => apiClient.affirmations.list(categoryId),
    ...options,
  });
}

function makeOptimisticAffirmation(input: AffirmationInput): Affirmation {
  const now = new Date().toISOString();
  return {
    id: `optimistic-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    text: input.text.trim(),
    categoryId: input.categoryId,
    userId: "optimistic",
    createdAt: now,
    updatedAt: now,
  };
}

export function useCreateAffirmation(categoryId: string) {
  const queryClient = useQueryClient();
  const queryKey = affirmationsQueryKey(categoryId);

  return useMutation({
    mutationFn: (input: AffirmationInput) => apiClient.affirmations.create(input),
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<Affirmation[]>(queryKey);
      const optimistic = makeOptimisticAffirmation(input);
      queryClient.setQueryData<Affirmation[]>(queryKey, (old) =>
        old ? [optimistic, ...old] : [optimistic]
      );
      return { previous, optimisticId: optimistic.id };
    },
    onError: (_err, _input, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSuccess: (created, _input, context) => {
      queryClient.setQueryData<Affirmation[]>(queryKey, (old) => {
        if (!old) return [created];
        return old.map((item) =>
          item.id === context?.optimisticId ? created : item
        );
      });
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey });
      void queryClient.invalidateQueries({ queryKey: categoriesQueryKey });
    },
  });
}

export function useUpdateAffirmation(categoryId: string) {
  const queryClient = useQueryClient();
  const queryKey = affirmationsQueryKey(categoryId);

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateAffirmationInput }) =>
      apiClient.affirmations.update(id, input),
    onMutate: async ({ id, input }) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<Affirmation[]>(queryKey);
      queryClient.setQueryData<Affirmation[]>(queryKey, (old) =>
        old?.map((item) =>
          item.id === id
            ? { ...item, text: input.text.trim(), updatedAt: new Date().toISOString() }
            : item
        )
      );
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey });
    },
  });
}

export function useDeleteAffirmation(categoryId: string) {
  const queryClient = useQueryClient();
  const queryKey = affirmationsQueryKey(categoryId);

  return useMutation({
    mutationFn: (id: string) => apiClient.affirmations.remove(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<Affirmation[]>(queryKey);
      queryClient.setQueryData<Affirmation[]>(queryKey, (old) =>
        old?.filter((item) => item.id !== id)
      );
      return { previous };
    },
    onError: (_err, _id, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey });
      void queryClient.invalidateQueries({ queryKey: categoriesQueryKey });
    },
  });
}
