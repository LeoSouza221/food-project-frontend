import { ProductEdit } from "@/features/products/components/product-edit";

interface ProductEditPageProps {
  params: Promise<{ id: string }>;
}

export const instant = false;

export default async function ProductEditPage({ params }: ProductEditPageProps) {
  const { id } = await params;
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Editar produto</h1>
        <p className="text-muted-foreground">Atualize os dados do produto.</p>
      </div>
      <ProductEdit id={id} />
    </section>
  );
}
