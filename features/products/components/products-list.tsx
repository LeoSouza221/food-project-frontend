"use client";

import { useProducts } from "../hooks/use-products";
import { useCategories } from "@/features/categories/hooks/use-categories";
import { useMemo, useState } from "react";
import { ProductSearch } from "./product-search";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { useProductMutations } from "../hooks/use-product-mutations";
import { ProductRequestError } from "../services/products.service";

function ProductListSkeleton() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nome</TableHead>
          <TableHead>Categoria</TableHead>
          <TableHead>Preço</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {Array.from({ length: 5 }).map((_, index) => (
          <TableRow key={index}>
            <TableCell>
              <Skeleton className="h-4 w-32" />
            </TableCell>

            <TableCell>
              <Skeleton className="h-4 w-20" />
            </TableCell>

            <TableCell>
              <Skeleton className="h-4 w-16" />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function ProductList() {
  const mutations = useProductMutations();
  const {
    data: productsData,
    isPending: isProductsPending,
    isError: isProductsError,
    error: productsError,
    refetch: refetchProducts,
    isFetching: isProductsFetching,
  } = useProducts();
  const {
    data: categoriesData,
    isPending: isCategoriesPending,
    isError: isCategoriesError,
    error: categoriesError,
    refetch: refetchCategories,
    isFetching: isCategoriesFetching,
  } = useCategories();

  const [search, setSearch] = useState("");
  const normalizedSearch = search.toLowerCase().trim();
  const filteredProducts = productsData
    ? productsData.products.filter((product) =>
        product.name.toLowerCase().includes(normalizedSearch),
      )
    : [];

  const isPending = isProductsPending || isCategoriesPending;
  const isError = isProductsError || isCategoriesError;
  const isFetching = isProductsFetching || isCategoriesFetching;

  const categoriesMap = useMemo(
    () => new Map(categoriesData?.categories.map((category) => [category.id, category.name]) || []),
    [categoriesData],
  );

  const getCategoryName = (categoryId: number) => {
    return categoriesMap.get(categoryId) || "Categoria não encontrada";
  };

  const deleteProduct = async (id: string, name: string) => {
    if (!window.confirm(`Deseja excluir o produto "${name}"?`)) return;
    try {
      await mutations.remove.mutateAsync(id);
      toast.success("Produto excluído com sucesso.");
    } catch (error) {
      toast.error(
        error instanceof ProductRequestError
          ? error.message
          : "Não foi possível excluir o produto. Tente novamente.",
      );
    }
  };

  if (isError) {
    return (
      <div className="space-y-3">
        <p>Erro ao carregar produtos: {productsError?.message || categoriesError?.message}</p>

        <Button
          onClick={() => {
            refetchProducts();
            refetchCategories();
          }}
        >
          Tentar novamente
        </Button>
      </div>
    );
  }

  if (isPending) {
    return <ProductListSkeleton />;
  }

  if (productsData?.products.length === 0) {
    return <p>Nenhum produto cadastrado.</p>;
  }

  return (
    <div className="space-y-4">
      <ProductSearch value={search} onChange={setSearch} />
      {isFetching && <p className="text-sm text-muted-foreground">Atualizando dados...</p>}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nome</TableHead>
            <TableHead>Categoria</TableHead>
            <TableHead>Preço</TableHead>
            <TableHead className="w-24 text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
              <TableRow key={product.id}>
                <TableCell>{product.name}</TableCell>
                <TableCell>{getCategoryName(product.category)}</TableCell>
                <TableCell>
                  {product.price.toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  })}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <Button
                      nativeButton={false}
                      render={<Link href={`/admin/products/${product.id}/edit`} />}
                      variant="ghost"
                      size="icon"
                      aria-label={`Editar ${product.name}`}
                      disabled={mutations.remove.isPending}
                    >
                      <Pencil />
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      aria-label={`Excluir ${product.name}`}
                      disabled={mutations.remove.isPending}
                      onClick={() => void deleteProduct(product.id, product.name)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={4} className="text-center">
                Nenhum produto corresponde à sua busca.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <p className="text-sm text-muted-foreground">
        {filteredProducts.length} produto(s) encontrado(s).
      </p>
    </div>
  );
}
