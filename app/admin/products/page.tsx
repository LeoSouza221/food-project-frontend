import { Button } from "@/components/ui/button";
import { ProductList } from "@/features/products/components/products-list";
import Link from "next/link";

export const instant = false;

export default function ProductsPage() {
  return (
    <section className="space-y-6">
      <div className="flex space-y-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Produtos</h1>

          <p className="text-muted-foreground">Gerencie os produtos do seu restaurante.</p>
        </div>
        <Button
          className="ml-auto"
          nativeButton={false}
          render={<Link href="/admin/products/create-product" />}
        >
          Adicionar Produto
        </Button>
      </div>

      <ProductList />
    </section>
  );
}
