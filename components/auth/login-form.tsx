"use client";
import { Card, CardContent } from "../ui/card";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { useQueryClient } from "@tanstack/react-query";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { sessionUserQueryKey } from "@/features/auth/hooks/use-session-user";

type LoginRole = "admin" | "customer";

const LoginForm = ({ role = "admin" }: { role?: LoginRole }) => {
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    setIsLoading(true);

    try {
      const result = await fetch(
        role === "admin" ? "/api/auth/login" : "/api/auth/customer-login",
        {
        method: "POST",
        body: JSON.stringify({
          identifier,
          password,
        }),
        headers: {
          "Content-Type": "application/json",
        },
        },
      );

      const data: unknown = await result.json();

      if (!result.ok) {
        const messages: Record<number, string> = {
          401: "Email, telefone ou senha inválidos.",
          403:
            role === "admin"
              ? "Acesso permitido apenas para administradores."
              : "Acesso permitido apenas para clientes.",
          409: "Encerre a sessão anterior antes de entrar novamente.",
          429: "Muitas tentativas. Aguarde e tente novamente.",
        };
        const backendError =
          typeof data === "object" &&
          data !== null &&
          "error" in data &&
          typeof data.error === "string"
            ? data.error
            : undefined;
        setErrorMessage(messages[result.status] || backendError || "Erro ao realizar login");
        return;
      }

      setIdentifier("");
      setPassword("");
      await queryClient.invalidateQueries({ queryKey: sessionUserQueryKey });
      router.replace(role === "admin" ? "/admin" : "/");
      router.refresh();
    } catch {
      setErrorMessage("Erro ao realizar login");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-sm">
      <CardContent>
        <form onSubmit={handleSubmit} method="POST" className="flex flex-col gap-4">
          <Input
            name="identifier"
            type="text"
            placeholder="Email ou telefone"
            className="h-10 border border-gray-300 rounded p-2"
            value={identifier}
            required
            autoComplete="username"
            onChange={(e) => {
              setIdentifier(e.target.value);
              setErrorMessage("");
            }}
          />
          <Input
            name="password"
            type="password"
            placeholder="Senha"
            className="h-10 border border-gray-300 rounded p-2"
            value={password}
            required
            autoComplete="current-password"
            onChange={(e) => {
              setPassword(e.target.value);
              setErrorMessage("");
            }}
          />
          {errorMessage && (
            <p className="text-sm text-destructive" role="alert">
              {errorMessage}
            </p>
          )}
          <div className="h-1 border-b border-gray-300"></div>
          <Button
            type="submit"
            className="h-10 bg-blue-500 text-white rounded p-2 w-full"
            disabled={isLoading}
          >
            {isLoading ? "Entrando..." : role === "admin" ? "Entrar como administrador" : "Entrar"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default LoginForm;
