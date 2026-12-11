"use client";

import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "../hooks/use-cart";
import {
  useRemoveCartItem,
  useUpdateCartItem,
} from "../hooks/use-cart-mutations";

const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function CartPage() {
  const cartQuery = useCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();

  if (cartQuery.isPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
    );
  }

  if (cartQuery.isError) {
    return (
      <Card>
        <CardContent className="space-y-4 py-8">
          <p role="alert">Não foi possível carregar o carrinho.</p>
          <Button variant="outline" onClick={() => void cartQuery.refetch()}>
            Tentar novamente
          </Button>
        </CardContent>
      </Card>
    );
  }

  const cart = cartQuery.data;
  const mutationError = updateItem.error ?? removeItem.error;
  if (cart.items.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Seu carrinho está vazio</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">Explore o cardápio e adicione seus produtos favoritos.</p>
          <Button nativeButton={false} render={<Link href="/" />}>
            Ver cardápio
          </Button>
        </CardContent>
      </Card>
    );
  }

  const isMutating = updateItem.isPending || removeItem.isPending;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Seu carrinho</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {cart.items.reduce((total, item) => total + item.quantity, 0)} item(ns)
        </p>
      </div>

      <div className="space-y-3">
        {mutationError && (
          <p className="text-sm text-destructive" role="alert">
            {mutationError.message || "Não foi possível atualizar o carrinho."}
          </p>
        )}
        {cart.items.map((item) => (
          <Card key={item.productId}>
            <CardContent className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <h2 className="font-medium">{item.name}</h2>
                <p className="text-sm text-muted-foreground">
                  {money.format(item.unitPrice)} cada
                </p>
              </div>
              <div className="flex items-center justify-between gap-5 sm:justify-end">
                <div className="flex items-center gap-2">
                  <Button
                    aria-label={`Diminuir ${item.name}`}
                    disabled={isMutating}
                    onClick={() =>
                      item.quantity === 1
                        ? removeItem.mutate(item.productId)
                        : updateItem.mutate({
                            productId: item.productId,
                            quantity: item.quantity - 1,
                          })
                    }
                    size="icon"
                    variant="outline"
                  >
                    <Minus aria-hidden="true" />
                  </Button>
                  <span className="min-w-8 text-center" aria-live="polite">
                    {item.quantity}
                  </span>
                  <Button
                    aria-label={`Aumentar ${item.name}`}
                    disabled={isMutating || item.quantity >= 99}
                    onClick={() =>
                      updateItem.mutate({
                        productId: item.productId,
                        quantity: item.quantity + 1,
                      })
                    }
                    size="icon"
                    variant="outline"
                  >
                    <Plus aria-hidden="true" />
                  </Button>
                </div>
                <div className="flex items-center gap-3">
                  <p className="min-w-24 text-right font-semibold">
                    {money.format(item.subtotal)}
                  </p>
                  <Button
                    aria-label={`Remover ${item.name}`}
                    disabled={isMutating}
                    onClick={() => removeItem.mutate(item.productId)}
                    size="icon"
                    variant="ghost"
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Subtotal</p>
            <p className="text-xl font-semibold">{money.format(cart.total)}</p>
          </div>
          <Button nativeButton={false} render={<Link href="/checkout" />} size="lg">
            Continuar para checkout
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
