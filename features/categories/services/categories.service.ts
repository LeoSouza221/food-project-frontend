import type { GetCategoriesResponse } from "../types/category";
import { authenticatedFetch } from "@/lib/client-session";

export async function getCategories(): Promise<GetCategoriesResponse> {
  const response = await authenticatedFetch("/api/categories");

  if (!response.ok) {
    throw new Error("Erro ao buscar categorias");
  }

  return response.json();
}
