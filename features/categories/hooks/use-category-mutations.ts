"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createCategory,
  deleteCategory,
  updateCategory,
} from "../services/categories.service";

export function useCategoryMutations() {
  const queryClient = useQueryClient();
  const refreshCategories = () => queryClient.invalidateQueries({ queryKey: ["categories"] });

  const create = useMutation({
    mutationFn: createCategory,
    onSuccess: refreshCategories,
  });
  const update = useMutation({
    mutationFn: ({ id, name }: { id: number; name: string }) => updateCategory(id, name),
    onSuccess: refreshCategories,
  });
  const remove = useMutation({
    mutationFn: deleteCategory,
    onSuccess: refreshCategories,
  });

  return { create, update, remove };
}
