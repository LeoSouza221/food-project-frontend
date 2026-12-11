import { Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CategoriesManager } from "@/features/categories/components/categories-manager";

export const instant = false;

export default function CategoriesPage() {
  return (
    <section className="space-y-6">
      <div className="flex items-start gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Categorias</h1>
          <p className="text-muted-foreground">Organize os produtos do seu restaurante.</p>
        </div>
        <Button
          className="ml-auto"
          nativeButton={false}
          render={<Link href="/admin/categories/create-category" />}
        >
          <Plus />
          Nova categoria
        </Button>
      </div>
      <CategoriesManager />
    </section>
  );
}
