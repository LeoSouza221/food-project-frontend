import { authenticatedFetch } from "@/lib/client-session";

export interface Product {
  id: string;
  name: string;
  price: number;
  category: number;
}

export interface GetProductsResponse {
  products: Product[];
}

export class ProductRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ProductRequestError";
  }
}

async function readProductResponse<T>(response: Response): Promise<T> {
  const data: unknown = await response.json();
  if (response.ok) return data as T;

  const backendMessage =
    typeof data === "object" && data !== null && "error" in data && typeof data.error === "string"
      ? data.error
      : "";
  const message =
    response.status === 409
      ? "Este produto está em um ou mais carrinhos e não pode ser excluído agora."
      : response.status === 404
        ? "O produto não foi encontrado. Atualize a lista e tente novamente."
        : response.status === 400
          ? "Confira os dados do produto e tente novamente."
          : backendMessage || "Não foi possível concluir a operação com o produto.";

  throw new ProductRequestError(message, response.status);
}

async function productRequest<T>(url: string, init?: RequestInit): Promise<T> {
  return readProductResponse(await authenticatedFetch(url, init));
}

export async function getProducts(): Promise<GetProductsResponse> {
  return readProductResponse(
    await fetch("/api/products", { cache: "no-store" }),
  );
}

export async function getProduct(id: string): Promise<Product> {
  const response = await productRequest<{ product: Product }>(`/api/products/${id}`);
  return response.product;
}

export async function createProduct(product: Omit<Product, "id">): Promise<Product> {
  const response = await productRequest<{ product: Product }>("/api/products", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(product),
  });
  return response.product;
}

export async function updateProduct(
  id: string,
  updates: Partial<Omit<Product, "id">>,
): Promise<Product> {
  const response = await productRequest<{ product: Product }>(`/api/products/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });
  return response.product;
}

export async function deleteProduct(id: string): Promise<void> {
  await productRequest<{ message: string }>(`/api/products/${id}`, { method: "DELETE" });
}
