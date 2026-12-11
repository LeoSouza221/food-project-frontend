import { describe, expect, it } from "vitest";
import type { Product } from "@/features/products/services/products.service";
import { filterCatalogProducts } from "./filter-products";

const products: Product[] = [
  { id: "1", name: "Suco de laranja", price: 8.5, category: 1 },
  { id: "2", name: "Suco de uva", price: 9, category: 1 },
  { id: "3", name: "Sanduíche natural", price: 15, category: 2 },
];

describe("filterCatalogProducts", () => {
  it("filters by case-insensitive product name", () => {
    expect(filterCatalogProducts(products, "  SUCO ", null)).toEqual(products.slice(0, 2));
  });

  it("combines category and text filters", () => {
    expect(filterCatalogProducts(products, "laranja", 1)).toEqual([products[0]]);
    expect(filterCatalogProducts(products, "laranja", 2)).toEqual([]);
  });
});
