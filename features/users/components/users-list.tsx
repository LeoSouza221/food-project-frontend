"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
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
import { useUsers } from "../hooks/use-users";
import { UserRequestError } from "../services/users.service";

const roleLabels = {
  admin: "Administrador",
  customer: "Cliente",
} as const;

export function UsersList() {
  const users = useUsers();
  const [search, setSearch] = useState("");

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("pt-BR");
    if (!users.data || !query) return users.data?.users ?? [];
    return users.data.users.filter((user) =>
      [user.name, user.email, user.phone]
        .join(" ")
        .toLocaleLowerCase("pt-BR")
        .includes(query),
    );
  }, [search, users.data]);

  if (users.isPending) {
    return (
      <div aria-label="Carregando usuários" className="space-y-3">
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (users.isError) {
    return (
      <div role="alert" className="space-y-3">
        <p>
          {users.error instanceof UserRequestError
            ? users.error.message
            : "Não foi possível carregar os usuários."}
        </p>
        <Button onClick={() => void users.refetch()}>Tentar novamente</Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Input
        aria-label="Buscar usuário"
        placeholder="Buscar por nome, email ou telefone..."
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      {users.data.users.length === 0 ? (
        <p className="py-8 text-center text-muted-foreground">Nenhum usuário cadastrado.</p>
      ) : filteredUsers.length === 0 ? (
        <p className="py-8 text-center text-muted-foreground">
          Nenhum usuário corresponde à busca.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Telefone</TableHead>
                <TableHead>Perfil</TableHead>
                <TableHead>Ação</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.phone}</TableCell>
                  <TableCell>{roleLabels[user.role]}</TableCell>
                  <TableCell>
                    <Button
                      nativeButton={false}
                      render={<Link href={`/admin/users/${user.id}`} />}
                      size="sm"
                      variant="outline"
                    >
                      Ver cadastro
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      <p className="text-sm text-muted-foreground">
        {filteredUsers.length} usuário(s) encontrado(s).
      </p>
      <p className="text-xs text-muted-foreground">
        A API ainda não oferece paginação; a lista contém todos os usuários retornados.
      </p>
    </div>
  );
}
