"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ProductForm } from "./product-form";
import { useProduct } from "../hooks/use-product";
import { useProductMutations } from "../hooks/use-product-mutations";
import type { Product } from "../services/products.service";

interface ProductEditProps {
  id: string;
}

export function ProductEdit({ id }: ProductEditProps) {
  const router = useRouter();
  const product = useProduct(id);
  const mutations = useProductMutations();

  if (product.isPending) return <p role="status">Carregando produto...</p>;
  if (product.isError) {
    return (
      <div role="alert" className="space-y-3">
        <p>Não foi possível carregar o produto. Ele pode ter sido removido.</p>
        <Button variant="outline" onClick={() => void product.refetch()}>Tentar novamente</Button>
      </div>
    );
  }

  async function update(values: Omit<Product, "id">) {
    await mutations.update.mutateAsync({ id, updates: values });
    toast.success("Produto atualizado com sucesso.");
    router.push("/admin/products");
  }

  return (
    <ProductForm
      key={product.data.id}
      initialProduct={product.data}
      pending={mutations.update.isPending}
      submitLabel="Salvar alterações"
      onSubmit={update}
    />
  );
}
