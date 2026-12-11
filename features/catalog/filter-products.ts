import type { Product } from "@/features/products/services/products.service";

export function filterCatalogProducts(
  products: Product[],
  search: string,
  categoryId: number | null,
): Product[] {
  const query = search.trim().toLocaleLowerCase("pt-BR");

  return products.filter((product) => {
    const matchesSearch = product.name.toLocaleLowerCase("pt-BR").includes(query);
    const matchesCategory = categoryId === null || product.category === categoryId;
    return matchesSearch && matchesCategory;
  });
}
