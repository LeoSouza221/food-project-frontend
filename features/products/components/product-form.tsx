"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCategories } from "@/features/categories/hooks/use-categories";
import type { Product } from "../services/products.service";
import { ProductRequestError } from "../services/products.service";

interface ProductFormProps {
  initialProduct?: Product;
  pending: boolean;
  submitLabel: string;
  onSubmit: (product: Omit<Product, "id">) => Promise<void>;
}

export function ProductForm({
  initialProduct,
  pending,
  submitLabel,
  onSubmit,
}: ProductFormProps) {
  const categories = useCategories();
  const [name, setName] = useState(initialProduct?.name ?? "");
  const [price, setPrice] = useState(initialProduct?.price.toString() ?? "");
  const [category, setCategory] = useState(initialProduct?.category.toString() ?? "");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    const numericPrice = Number(price);
    const numericCategory = Number(category);

    if (!trimmedName || Array.from(trimmedName).length > 100) {
      setError("Informe um nome com até 100 caracteres.");
      return;
    }
    if (
      !Number.isFinite(numericPrice) ||
      numericPrice <= 0 ||
      numericPrice > 99_999_999.99 ||
      !/^\d+(\.\d{1,2})?$/.test(price)
    ) {
      setError("Informe um preço positivo com no máximo duas casas decimais.");
      return;
    }
    if (!Number.isInteger(numericCategory) || numericCategory <= 0) {
      setError("Selecione uma categoria.");
      return;
    }

    setError("");
    try {
      await onSubmit({ name: trimmedName, price: numericPrice, category: numericCategory });
      if (!initialProduct) {
        setName("");
        setPrice("");
        setCategory("");
      }
    } catch (reason) {
      setError(
        reason instanceof ProductRequestError
          ? reason.message
          : "Não foi possível salvar o produto. Tente novamente.",
      );
    }
  }

  if (categories.isPending) {
    return <p role="status">Carregando categorias...</p>;
  }
  if (categories.isError) {
    return (
      <div role="alert" className="space-y-3">
        <p>Não foi possível carregar as categorias. Tente novamente.</p>
        <Button type="button" variant="outline" onClick={() => void categories.refetch()}>
          Tentar novamente
        </Button>
      </div>
    );
  }
  if (categories.data.categories.length === 0) {
    return (
      <Card>
        <CardContent className="space-y-3 py-6">
          <p>Cadastre uma categoria antes de criar ou editar produtos.</p>
          <Button nativeButton={false} render={<Link href="/admin/categories" />}>
            Gerenciar categorias
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        <form className="space-y-5" onSubmit={submit}>
          <div className="space-y-2">
            <Label htmlFor="product-name">Nome</Label>
            <Input
              id="product-name"
              name="name"
              type="text"
              value={name}
              maxLength={100}
              required
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="product-category">Categoria</Label>
              <select
                id="product-category"
                name="category"
                value={category}
                required
                onChange={(event) => setCategory(event.target.value)}
                className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 h-9 w-full rounded-lg border px-3 text-sm focus-visible:ring-3"
              >
                <option value="" disabled>Selecione uma categoria</option>
                {categories.data.categories.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="product-price">Preço (R$)</Label>
              <Input
                id="product-price"
                name="price"
                type="number"
                min="0.01"
                max="99999999.99"
                step="0.01"
                value={price}
                required
                onChange={(event) => setPrice(event.target.value)}
              />
            </div>
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" disabled={pending}>
            {pending ? "Salvando..." : submitLabel}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
