"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useUser } from "../hooks/use-users";
import { UserRequestError } from "../services/users.service";

const roleLabels = {
  admin: "Administrador",
  customer: "Cliente",
} as const;

export function UserDetails({ id }: { id: string }) {
  const user = useUser(id);

  if (user.isPending) {
    return <Skeleton aria-label="Carregando cadastro" className="h-80 w-full" />;
  }

  if (user.isError) {
    return (
      <div role="alert" className="space-y-3">
        <p>
          {user.error instanceof UserRequestError
            ? user.error.message
            : "Não foi possível carregar o cadastro."}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button nativeButton={false} variant="outline" render={<Link href="/admin/users" />}>
            <ArrowLeft />
            Voltar aos usuários
          </Button>
          <Button onClick={() => void user.refetch()}>Tentar novamente</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Button nativeButton={false} variant="outline" render={<Link href="/admin/users" />}>
        <ArrowLeft />
        Voltar aos usuários
      </Button>
      <Card>
        <CardHeader>
          <CardTitle>{user.data.name}</CardTitle>
          <CardDescription>{roleLabels[user.data.role]}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 sm:grid-cols-2">
          <section aria-labelledby="user-contact-heading" className="space-y-3">
            <h2 id="user-contact-heading" className="font-semibold">Contato</h2>
            <dl className="space-y-2 text-sm">
              <div>
                <dt className="text-muted-foreground">Email</dt>
                <dd className="break-all">{user.data.email}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Telefone</dt>
                <dd>{user.data.phone}</dd>
              </div>
            </dl>
          </section>
          <section aria-labelledby="user-address-heading" className="space-y-3">
            <h2 id="user-address-heading" className="font-semibold">Endereço</h2>
            <address className="text-sm not-italic">
              {user.data.address.street}, {user.data.address.number}
              <br />
              {user.data.address.neighborhood}, {user.data.address.city} - {user.data.address.state}
            </address>
          </section>
          <section aria-labelledby="user-id-heading" className="space-y-2 sm:col-span-2">
            <h2 id="user-id-heading" className="font-semibold">Identificador</h2>
            <p className="break-all text-sm text-muted-foreground">{user.data.id}</p>
          </section>
        </CardContent>
      </Card>
    </div>
  );
}
