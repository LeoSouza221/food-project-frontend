"use client";

import { useMemo, useState } from "react";
import { Minus, Plus, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { useAddCartItem } from "@/features/cart/hooks/use-cart-mutations";
import { useCategories } from "@/features/categories/hooks/use-categories";
import { useSessionUser } from "@/features/auth/hooks/use-session-user";
import { useProducts } from "@/features/products/hooks/use-products";
import Link from "next/link";
import { filterCatalogProducts } from "../filter-products";

const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function Catalog() {
  const products = useProducts();
  const categories = useCategories();
  const session = useSessionUser();
  const addCartItem = useAddCartItem();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [quantities, setQuantities] = useState<Record<string, number>>({});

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
            {session.isPending ? (
              <span aria-hidden="true" className="h-9 w-20" />
            ) : session.isError ? (
              <div role="alert" className="flex items-center gap-2 text-sm text-destructive">
                <span>Falha ao verificar sessão.</span>
                <button
                  className="underline underline-offset-4"
                  onClick={() => void session.refetch()}
                  type="button"
                >
                  Tentar novamente
                </button>
              </div>
            ) : session.data ? (
              <Link
                aria-label={
                  session.data.role === "admin"
                    ? "Abrir área administrativa"
                    : "Abrir carrinho do cliente"
                }
                className="flex size-9 items-center justify-center rounded-full border text-muted-foreground hover:bg-muted hover:text-foreground"
                href={session.data.role === "admin" ? "/admin" : "/cart"}
                title="Acessar conta"
              >
                <UserRound aria-hidden="true" className="size-5" />
              </Link>
            ) : (
              <>
                <Link
                  className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  href="/login"
                >
                  Entrar
                </Link>
                <Link
                  className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/80"
                  href="/register"
                >
                  Criar conta
                </Link>
              </>
            )}
            <Link
              className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              href="/cart"
            >
              Carrinho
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
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-lg font-semibold">{money.format(product.price)}</p>
                    <div
                      aria-label={`Quantidade de ${product.name}`}
                      className="flex items-center gap-1"
                    >
                      <Button
                        aria-label={`Diminuir quantidade de ${product.name}`}
                        disabled={addCartItem.isPending || (quantities[product.id] ?? 1) <= 1}
                        onClick={() =>
                          setQuantities((current) => ({
                            ...current,
                            [product.id]: Math.max(1, (current[product.id] ?? 1) - 1),
                          }))
                        }
                        size="icon"
                        type="button"
                        variant="outline"
                      >
                        <Minus aria-hidden="true" />
                      </Button>
                      <span aria-live="polite" className="min-w-7 text-center">
                        {quantities[product.id] ?? 1}
                      </span>
                      <Button
                        aria-label={`Aumentar quantidade de ${product.name}`}
                        disabled={addCartItem.isPending || (quantities[product.id] ?? 1) >= 99}
                        onClick={() =>
                          setQuantities((current) => ({
                            ...current,
                            [product.id]: Math.min(99, (current[product.id] ?? 1) + 1),
                          }))
                        }
                        size="icon"
                        type="button"
                        variant="outline"
                      >
                        <Plus aria-hidden="true" />
                      </Button>
                    </div>
                    <Button
                      disabled={addCartItem.isPending}
                      onClick={() => {
                        const quantity = quantities[product.id] ?? 1;
                        addCartItem.mutate(
                          { productId: product.id, quantity },
                          {
                            onSuccess: () => {
                              setQuantities((current) => ({ ...current, [product.id]: 1 }));
                              toast.success(
                                quantity === 1
                                  ? `${product.name} adicionado ao carrinho.`
                                  : `${quantity} unidades de ${product.name} adicionadas ao carrinho.`,
                              );
                            },
                            onError: (error) =>
                              toast.error(
                                error instanceof Error
                                  ? error.message
                                  : "Não foi possível adicionar ao carrinho.",
                              ),
                          },
                        );
                      }}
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
