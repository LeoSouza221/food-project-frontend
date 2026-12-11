"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/features/cart/hooks/use-cart";
import { useCreateOrder } from "../hooks/use-create-order";
import { useOrderPreview } from "../hooks/use-order-preview";
import { OrderRequestError } from "../services/orders.service";
import type {
  CreateOrderInput,
  Order,
  OrderFulfillmentType,
} from "../types/order";

const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

type AddressForm = {
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
  complement: string;
};

const emptyAddress: AddressForm = {
  street: "",
  number: "",
  neighborhood: "",
  city: "",
  state: "",
  complement: "",
};

function Field({
  id,
  label,
  containerClassName,
  ...props
}: React.ComponentProps<typeof Input> & { label: string; containerClassName?: string }) {
  return (
    <label className={`space-y-1.5 ${containerClassName ?? ""}`} htmlFor={id}>
      <span className="text-sm font-medium">{label}</span>
      <Input id={id} {...props} />
    </label>
  );
}

export function CheckoutPage() {
  const cartQuery = useCart();
  const [fulfillmentType, setFulfillmentType] =
    useState<OrderFulfillmentType>("pickup");
  const [address, setAddress] = useState(emptyAddress);
  const [notes, setNotes] = useState("");
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const createOrderMutation = useCreateOrder();
  const previewQuery = useOrderPreview(fulfillmentType, cartQuery.data);

  function updateAddress(field: keyof AddressForm, value: string) {
    setAddress((current) => ({ ...current, [field]: value }));
  }

  function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const shared = notes.trim() ? { notes: notes.trim() } : {};
    const input: CreateOrderInput =
      fulfillmentType === "delivery"
        ? {
            fulfillmentType,
            deliveryAddress: {
              street: address.street.trim(),
              number: address.number.trim(),
              neighborhood: address.neighborhood.trim(),
              city: address.city.trim(),
              state: address.state.trim().toUpperCase(),
              ...(address.complement.trim() && {
                complement: address.complement.trim(),
              }),
            },
            ...shared,
          }
        : { fulfillmentType, ...shared };

    createOrderMutation.mutate(input, {
      onSuccess: (order) => {
        setAddress(emptyAddress);
        setNotes("");
        setFulfillmentType("pickup");
        setCreatedOrder(order);
      },
    });
  }

  if (cartQuery.isPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (cartQuery.isError) {
    return (
      <Card>
        <CardContent className="space-y-4 py-8">
          <p role="alert">Não foi possível carregar o carrinho para o checkout.</p>
          <Button variant="outline" onClick={() => void cartQuery.refetch()}>
            Tentar novamente
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (createdOrder) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Pedido enviado com sucesso</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p role="status">
            Pedido <span className="font-medium">{createdOrder.id}</span> confirmado para{" "}
            {createdOrder.fulfillmentType === "delivery" ? "entrega" : "retirada"}.
          </p>
          <p>
            Total: <span className="font-semibold">{money.format(createdOrder.total)}</span>
          </p>
          <Button nativeButton={false} render={<Link href="/" />}>
            Voltar ao cardápio
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (cartQuery.data.items.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Não há itens para finalizar</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">Adicione produtos ao carrinho antes do checkout.</p>
          <Button nativeButton={false} render={<Link href="/cart" />} variant="outline">
            Voltar ao carrinho
          </Button>
        </CardContent>
      </Card>
    );
  }

  const preview = previewQuery.data;
  const createError = createOrderMutation.error;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Finalizar pedido</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Escolha como deseja receber seu pedido.
        </p>
      </div>

      <form className="grid gap-6 lg:grid-cols-[1fr_20rem]" onSubmit={submitOrder}>
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Forma de atendimento</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {([
                ["pickup", "Retirada no estabelecimento"],
                ["delivery", "Entrega"],
              ] as const).map(([value, label]) => (
                <label
                  className="flex cursor-pointer items-center gap-3 rounded-lg border p-4"
                  key={value}
                >
                  <input
                    checked={fulfillmentType === value}
                    name="fulfillmentType"
                    onChange={() => setFulfillmentType(value)}
                    required
                    type="radio"
                    value={value}
                  />
                  <span className="text-sm font-medium">{label}</span>
                </label>
              ))}
            </CardContent>
          </Card>

          {fulfillmentType === "delivery" && (
            <Card>
              <CardHeader>
                <CardTitle>Endereço de entrega</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <Field
                  autoComplete="address-line1"
                  containerClassName="sm:col-span-2"
                  id="delivery-street"
                  label="Rua"
                  maxLength={150}
                  onChange={(event) => updateAddress("street", event.target.value)}
                  required
                  value={address.street}
                />
                <Field
                  autoComplete="address-line2"
                  id="delivery-number"
                  label="Número"
                  maxLength={20}
                  onChange={(event) => updateAddress("number", event.target.value)}
                  required
                  value={address.number}
                />
                <Field
                  autoComplete="address-level4"
                  id="delivery-neighborhood"
                  label="Bairro"
                  maxLength={100}
                  onChange={(event) => updateAddress("neighborhood", event.target.value)}
                  required
                  value={address.neighborhood}
                />
                <Field
                  autoComplete="address-level2"
                  id="delivery-city"
                  label="Cidade"
                  maxLength={100}
                  onChange={(event) => updateAddress("city", event.target.value)}
                  required
                  value={address.city}
                />
                <Field
                  autoComplete="address-level1"
                  id="delivery-state"
                  label="Estado (UF)"
                  maxLength={2}
                  onChange={(event) =>
                    updateAddress("state", event.target.value.toUpperCase())
                  }
                  pattern="[A-Za-z]{2}"
                  placeholder="PR"
                  required
                  value={address.state}
                />
                <Field
                  autoComplete="off"
                  id="delivery-complement"
                  label="Complemento (opcional)"
                  maxLength={100}
                  onChange={(event) => updateAddress("complement", event.target.value)}
                  value={address.complement}
                />
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Observações</CardTitle>
            </CardHeader>
            <CardContent>
              <label className="space-y-1.5" htmlFor="order-notes">
                <span className="text-sm text-muted-foreground">
                  Instruções para o restaurante (opcional)
                </span>
                <textarea
                  className="min-h-24 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  id="order-notes"
                  maxLength={1000}
                  onChange={(event) => setNotes(event.target.value)}
                  value={notes}
                />
              </label>
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Resumo do pedido</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {previewQuery.isPending ? (
              <div aria-live="polite" className="space-y-2">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-3/4" />
              </div>
            ) : previewQuery.isError ? (
              <div className="space-y-3">
                <p className="text-sm text-destructive" role="alert">
                  Não foi possível calcular o resumo do pedido.
                </p>
                <Button
                  onClick={() => void previewQuery.refetch()}
                  type="button"
                  variant="outline"
                >
                  Recalcular
                </Button>
              </div>
            ) : (
              <>
                <ul className="space-y-3">
                  {preview?.items.map((item) => (
                    <li
                      className="flex justify-between gap-3 text-sm"
                      key={item.productId}
                    >
                      <span>
                        {item.quantity} × {item.name}
                      </span>
                      <span className="shrink-0">{money.format(item.subtotal)}</span>
                    </li>
                  ))}
                </ul>
                <div className="space-y-2 border-t pt-3 text-sm">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{money.format(preview?.subtotal ?? 0)}</span>
                  </div>
                  {fulfillmentType === "delivery" && (
                    <div className="flex justify-between">
                      <span>Taxa de entrega</span>
                      <span>{money.format(preview?.deliveryFee ?? 0)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-semibold">
                    <span>Total</span>
                    <span>{money.format(preview?.total ?? 0)}</span>
                  </div>
                </div>
              </>
            )}

            {createError && (
              <p className="text-sm text-destructive" role="alert">
                {createError instanceof OrderRequestError
                  ? createError.message
                  : "Não foi possível enviar o pedido. Tente novamente."}
              </p>
            )}

            <Button
              className="w-full"
              disabled={
                createOrderMutation.isPending ||
                previewQuery.isPending ||
                previewQuery.isError ||
                !preview
              }
              type="submit"
            >
              {createOrderMutation.isPending ? "Enviando pedido..." : "Confirmar pedido"}
            </Button>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
