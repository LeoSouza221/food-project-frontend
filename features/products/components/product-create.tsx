"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ProductForm } from "./product-form";
import { useCreateProduct } from "../hooks/use-create-product";

export function ProductCreate() {
  const router = useRouter();
  const mutation = useCreateProduct();

  async function create(product: Parameters<typeof mutation.mutateAsync>[0]) {
    await mutation.mutateAsync(product);
    toast.success("Produto criado com sucesso.");
    router.push("/admin/products");
  }

  return (
    <ProductForm
      pending={mutation.isPending}
      submitLabel="Criar produto"
      onSubmit={create}
    />
  );
}
