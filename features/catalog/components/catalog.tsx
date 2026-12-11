"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { useAddCartItem } from "@/features/cart/hooks/use-cart-mutations";
import { useCategories } from "@/features/categories/hooks/use-categories";
import { useProducts } from "@/features/products/hooks/use-products";
import Link from "next/link";
import { filterCatalogProducts } from "../filter-products";

const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function Catalog() {
  const products = useProducts();
  const categories = useCategories();
  const addCartItem = useAddCartItem();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

  const filteredProducts = useMemo(
    () =>
      filterCatalogProducts(
        products.data?.products ?? [],
        search,
        selectedCategory,
      ),
    [products.data, search, selectedCategory],
  );
  const categoryNames = useMemo(
    () => new Map(categories.data?.categories.map((category) => [category.id, category.name])),
    [categories.data],
  );

  if (products.isPending || categories.isPending) {
    return (
      <main className="mx-auto min-h-screen max-w-6xl space-y-8 px-4 py-10 sm:px-6">
        <div className="space-y-3">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-5 w-96 max-w-full" />
        </div>
        <Skeleton className="h-10 w-full max-w-xl" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-40" />
          ))}
        </div>
      </main>
    );
  }

  if (products.isError || categories.isError) {
    return (
      <main className="mx-auto flex min-h-screen max-w-6xl flex-col items-start justify-center gap-4 px-4 py-10 sm:px-6">
        <h1 className="text-2xl font-semibold">Não foi possível carregar o cardápio</h1>
        <p className="text-muted-foreground">
          Verifique sua conexão e tente carregar os dados novamente.
        </p>
        <div className="flex gap-2">
          {products.isError && (
            <Button onClick={() => void products.refetch()}>Tentar produtos novamente</Button>
          )}
          {categories.isError && (
            <Button variant="outline" onClick={() => void categories.refetch()}>
              Tentar categorias novamente
            </Button>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
          <p className="text-lg font-semibold tracking-tight">Food Project</p>
          <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
            <Badge variant="secondary">Cardápio</Badge>
            <Link
              className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              href="/login"
            >
              Entrar
            </Link>
            <Link
              className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              href="/cart"
            >
              Carrinho
            </Link>
            <Link
              className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/80"
              href="/register"
            >
              Criar conta
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
        <section className="space-y-3">
          <p className="text-sm font-medium text-primary">Conheça nosso menu</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">O que vai ser hoje?</h1>
          <p className="max-w-2xl text-muted-foreground">
            Explore os produtos do nosso cardápio e encontre seu próximo favorito.
          </p>
        </section>

        <section aria-label="Filtros do cardápio" className="space-y-4">
          <Input
            aria-label="Buscar produto no cardápio"
            placeholder="Buscar produto..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-10 max-w-xl bg-background"
          />
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant={selectedCategory === null ? "default" : "outline"}
              aria-pressed={selectedCategory === null}
              onClick={() => setSelectedCategory(null)}
            >
              Todas as categorias
            </Button>
            {categories.data.categories.map((category) => (
              <Button
                key={category.id}
                type="button"
                size="sm"
                variant={selectedCategory === category.id ? "default" : "outline"}
                aria-pressed={selectedCategory === category.id}
                onClick={() => setSelectedCategory(category.id)}
              >
                {category.name}
              </Button>
            ))}
          </div>
        </section>

        {products.data.products.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              O cardápio ainda não tem produtos cadastrados.
            </CardContent>
          </Card>
        ) : filteredProducts.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              Nenhum produto corresponde aos filtros selecionados.
            </CardContent>
          </Card>
        ) : (
          <section aria-label="Produtos do cardápio" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <Card key={product.id} className="h-full bg-background">
                <CardHeader className="space-y-3">
                  <Badge variant="outline" className="w-fit">
                    {categoryNames.get(product.category) ?? "Categoria"}
                  </Badge>
                  <CardTitle className="text-lg">{product.name}</CardTitle>
                </CardHeader>
                <CardContent className="mt-auto">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-lg font-semibold">{money.format(product.price)}</p>
                    <Button
                      disabled={addCartItem.isPending}
                      onClick={() =>
                        addCartItem.mutate(product.id, {
                          onSuccess: () => toast.success(`${product.name} adicionado ao carrinho.`),
                          onError: (error) =>
                            toast.error(
                              error instanceof Error
                                ? error.message
                                : "Não foi possível adicionar ao carrinho.",
                            ),
                        })
                      }
                      type="button"
                    >
                      Adicionar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </section>
        )}
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {filteredProducts.length} produto(s) exibido(s).
        </p>
      </div>
    </main>
  );
}
