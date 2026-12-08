import { CategoriesManager } from "@/features/categories/components/categories-manager";

export default function CategoriesPage() {
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Categorias</h1>
        <p className="text-muted-foreground">Organize os produtos do seu restaurante.</p>
      </div>
      <CategoriesManager />
    </section>
  );
}
