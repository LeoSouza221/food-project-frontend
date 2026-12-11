import type { Category, GetCategoriesResponse } from "../types/category";
import { authenticatedFetch } from "@/lib/client-session";

export class CategoryRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "CategoryRequestError";
  }
}

async function readCategoryResponse<T>(response: Response): Promise<T> {
  if (response.ok) return response.json() as Promise<T>;

  const data: unknown = await response.json();
  const backendMessage =
    typeof data === "object" && data !== null && "error" in data && typeof data.error === "string"
      ? data.error
      : "";
  const message =
    response.status === 409
      ? "Não é possível excluir esta categoria porque há produtos associados."
      : response.status === 400
        ? "Confira o nome da categoria e tente novamente."
        : backendMessage || "Não foi possível concluir a operação com a categoria.";

  throw new CategoryRequestError(message, response.status);
}

async function categoryRequest<T>(url: string, init?: RequestInit): Promise<T> {
  return readCategoryResponse(await authenticatedFetch(url, init));
}

export async function getCategories(): Promise<GetCategoriesResponse> {
  return readCategoryResponse(await fetch("/api/categories", { cache: "no-store" }));
}

export async function createCategory(name: string): Promise<Category> {
  const response = await categoryRequest<{ category: Category }>("/api/categories", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
  return response.category;
}

export async function updateCategory(id: number, name: string): Promise<Category> {
  const response = await categoryRequest<{ category: Category }>(`/api/categories/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
  return response.category;
}

export async function deleteCategory(id: number): Promise<void> {
  await categoryRequest<{ message: string }>(`/api/categories/${id}`, { method: "DELETE" });
}
