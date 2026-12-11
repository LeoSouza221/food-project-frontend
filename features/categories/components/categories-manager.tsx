"use client";

import { useState } from "react";
import { Pencil, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCategories } from "../hooks/use-categories";
import { useCategoryMutations } from "../hooks/use-category-mutations";
import { CategoryRequestError } from "../services/categories.service";
import {
  MAX_CATEGORY_NAME_LENGTH,
  validateCategoryName,
} from "../validation";

function getErrorMessage(error: unknown) {
  return error instanceof CategoryRequestError
    ? error.message
    : "Não foi possível concluir a operação. Tente novamente.";
}

export function CategoriesManager() {
  const categories = useCategories();
  const mutations = useCategoryMutations();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState("");
  const [editError, setEditError] = useState("");
  const mutationPending = mutations.update.isPending || mutations.remove.isPending;

  async function submitUpdate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (editingId === null) return;
    const error = validateCategoryName(editingName);
    if (error) {
      setEditError(error);
      return;
    }
    setEditError("");
    try {
      await mutations.update.mutateAsync({ id: editingId, name: editingName.trim() });
      setEditingId(null);
      setEditingName("");
      toast.success("Categoria atualizada com sucesso.");
    } catch (error) {
      setEditError(getErrorMessage(error));
    }
  }

  async function removeCategory(id: number, categoryName: string) {
    if (!window.confirm(`Deseja excluir a categoria "${categoryName}"?`)) return;
    setEditError("");
    try {
      await mutations.remove.mutateAsync(id);
      toast.success("Categoria excluída com sucesso.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  if (categories.isPending) {
    return (
      <div aria-label="Carregando categorias" className="space-y-3">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-12" />
        ))}
      </div>
    );
  }

  if (categories.isError) {
    return (
      <div role="alert" className="space-y-3">
        <p>Não foi possível carregar as categorias.</p>
        <Button onClick={() => void categories.refetch()}>Tentar novamente</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {categories.data.categories.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            Nenhuma categoria cadastrada. Use “Nova categoria” para organizar os produtos.
          </CardContent>
        </Card>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Categoria</TableHead>
              <TableHead className="w-32 text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.data.categories.map((category) => (
              <TableRow key={category.id}>
                <TableCell>
                  {editingId === category.id ? (
                    <form
                      onSubmit={submitUpdate}
                      className="flex min-w-56 items-center gap-2"
                      aria-label={`Editar ${category.name}`}
                    >
                      <Input
                        aria-label={`Nome da categoria de ${category.name}`}
                        value={editingName}
                        maxLength={MAX_CATEGORY_NAME_LENGTH}
                        onChange={(event) => {
                          setEditingName(event.target.value);
                          setEditError("");
                        }}
                        required
                        autoFocus
                      />
                      <Button type="submit" size="sm" disabled={mutationPending}>Salvar</Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        aria-label="Cancelar edição"
                        disabled={mutationPending}
                        onClick={() => {
                          setEditingId(null);
                          setEditError("");
                        }}
                      >
                        <X />
                      </Button>
                    </form>
                  ) : (
                    category.name
                  )}
                  {editError && editingId === category.id && (
                    <p role="alert" className="mt-2 text-sm text-destructive">{editError}</p>
                  )}
                </TableCell>
                <TableCell>
                  {editingId !== category.id && (
                    <div className="flex justify-end gap-1">
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        aria-label={`Editar ${category.name}`}
                        disabled={mutationPending}
                        onClick={() => {
                          setEditingId(category.id);
                          setEditingName(category.name);
                          setEditError("");
                        }}
                      >
                        <Pencil />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="destructive"
                        aria-label={`Excluir ${category.name}`}
                        disabled={mutationPending}
                        onClick={() => void removeCategory(category.id, category.name)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
