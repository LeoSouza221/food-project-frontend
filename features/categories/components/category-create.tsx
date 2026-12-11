"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCategoryMutations } from "../hooks/use-category-mutations";
import { CategoryRequestError } from "../services/categories.service";
import {
  MAX_CATEGORY_NAME_LENGTH,
  validateCategoryName,
} from "../validation";

function getErrorMessage(error: unknown) {
  return error instanceof CategoryRequestError
    ? error.message
    : "Não foi possível criar a categoria. Tente novamente.";
}

export function CategoryCreate() {
  const router = useRouter();
  const mutation = useCategoryMutations();
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validateCategoryName(name);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    try {
      await mutation.create.mutateAsync(name.trim());
      setName("");
      toast.success("Categoria criada com sucesso.");
      router.push("/admin/categories");
    } catch (reason) {
      setError(getErrorMessage(reason));
    }
  }

  return (
    <Card>
      <CardContent className="space-y-4">
        <form className="space-y-4" onSubmit={submit}>
          <div className="space-y-2">
            <Label htmlFor="category-name">Nome da categoria</Label>
            <Input
              autoFocus
              id="category-name"
              maxLength={MAX_CATEGORY_NAME_LENGTH}
              name="name"
              onChange={(event) => {
                setName(event.target.value);
                setError("");
              }}
              placeholder="Ex.: Bebidas"
              required
              value={name}
            />
          </div>
          {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
          <div className="flex flex-wrap gap-2">
            <Button disabled={mutation.create.isPending} type="submit">
              {mutation.create.isPending ? "Criando..." : "Criar categoria"}
            </Button>
            <Button
              nativeButton={false}
              render={<Link href="/admin/categories" />}
              type="button"
              variant="outline"
            >
              Cancelar
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
