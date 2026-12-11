import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CategoryCreate } from "@/features/categories/components/category-create";

export const instant = false;

export default function CreateCategoryPage() {
  return (
    <section className="space-y-6">
      <div className="flex items-start gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Criar categoria</h1>
          <p className="text-muted-foreground">
            Adicione uma categoria para organizar os produtos do restaurante.
          </p>
        </div>
        <Button
          className="ml-auto"
          nativeButton={false}
          render={<Link href="/admin/categories" />}
          variant="outline"
        >
          Voltar
        </Button>
      </div>
      <CategoryCreate />
    </section>
  );
}
