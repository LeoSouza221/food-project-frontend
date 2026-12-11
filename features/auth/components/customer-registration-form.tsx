"use client";

import { useState, type ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { UserAddress } from "@/features/users/types/user";
import Link from "next/link";

type RegistrationValues = {
  name: string;
  email: string;
  phone: string;
  password: string;
  passwordConfirmation: string;
  address: UserAddress;
};

const emptyValues: RegistrationValues = {
  name: "",
  email: "",
  phone: "",
  password: "",
  passwordConfirmation: "",
  address: {
    street: "",
    number: "",
    city: "",
    state: "",
    neighborhood: "",
  },
};

function TextField({
  label,
  containerClassName,
  ...props
}: ComponentProps<typeof Input> & { label: string; containerClassName?: string }) {
  return (
    <label
      className={`space-y-1.5 ${containerClassName ?? ""}`}
      htmlFor={props.id}
    >
      <span className="text-sm font-medium">{label}</span>
      <Input {...props} />
    </label>
  );
}

export function CustomerRegistrationForm() {
  const [values, setValues] = useState(emptyValues);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [registered, setRegistered] = useState(false);

  function updateAddress(field: keyof UserAddress, value: string) {
    setValues((current) => ({
      ...current,
      address: { ...current.address, [field]: value },
    }));
    setErrorMessage("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    if (values.password !== values.passwordConfirmation) {
      setErrorMessage("As senhas não conferem.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          phone: values.phone,
          password: values.password,
          address: values.address,
        }),
      });

      if (response.status === 201) {
        setValues(emptyValues);
        setRegistered(true);
        return;
      }

      if (response.status === 409) {
        setErrorMessage("Este email ou telefone já está cadastrado.");
      } else if (response.status === 400) {
        setErrorMessage("Confira os dados informados e tente novamente.");
      } else {
        setErrorMessage("Não foi possível criar a conta. Tente novamente mais tarde.");
      }
    } catch {
      setErrorMessage("Não foi possível conectar ao serviço. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Criar conta de cliente</CardTitle>
        <CardDescription>
          Preencha seus dados para fazer pedidos e acompanhar suas compras.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {registered ? (
          <div className="space-y-4" role="status">
            <p>Conta criada com sucesso. Agora você já pode entrar.</p>
            <Button nativeButton={false} render={<Link href="/login" />}>
              Ir para o login
            </Button>
          </div>
        ) : (
          <form className="space-y-6" onSubmit={handleSubmit}>
            <section aria-labelledby="personal-data-title" className="space-y-3">
              <h2 className="font-medium" id="personal-data-title">
                Dados pessoais
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  autoComplete="name"
                  id="name"
                  label="Nome"
                  maxLength={100}
                  onChange={(event) =>
                    setValues((current) => ({ ...current, name: event.target.value }))
                  }
                  required
                  value={values.name}
                />
                <TextField
                  autoComplete="email"
                  id="email"
                  label="Email"
                  maxLength={254}
                  onChange={(event) =>
                    setValues((current) => ({ ...current, email: event.target.value }))
                  }
                  required
                  type="email"
                  value={values.email}
                />
                <TextField
                  autoComplete="tel"
                  id="phone"
                  inputMode="numeric"
                  label="Telefone com DDD"
                  maxLength={11}
                  onChange={(event) =>
                    setValues((current) => ({
                      ...current,
                      phone: event.target.value.replace(/\D/g, "").slice(0, 11),
                    }))
                  }
                  pattern="[0-9]{10,11}"
                  placeholder="11987654321"
                  required
                  type="tel"
                  value={values.phone}
                />
                <TextField
                  autoComplete="new-password"
                  id="password"
                  label="Senha (8 a 72 caracteres)"
                  maxLength={72}
                  minLength={8}
                  onChange={(event) =>
                    setValues((current) => ({ ...current, password: event.target.value }))
                  }
                  required
                  type="password"
                  value={values.password}
                />
                <TextField
                  autoComplete="new-password"
                  id="password-confirmation"
                  label="Confirme a senha"
                  maxLength={72}
                  minLength={8}
                  onChange={(event) =>
                    setValues((current) => ({
                      ...current,
                      passwordConfirmation: event.target.value,
                    }))
                  }
                  required
                  type="password"
                  value={values.passwordConfirmation}
                />
              </div>
            </section>

            <section aria-labelledby="address-title" className="space-y-3">
              <h2 className="font-medium" id="address-title">
                Endereço
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  autoComplete="address-line1"
                  containerClassName="sm:col-span-2"
                  id="street"
                  label="Rua"
                  maxLength={150}
                  onChange={(event) => updateAddress("street", event.target.value)}
                  required
                  value={values.address.street}
                />
                <TextField
                  autoComplete="address-line2"
                  id="number"
                  label="Número"
                  maxLength={20}
                  onChange={(event) => updateAddress("number", event.target.value)}
                  required
                  value={values.address.number}
                />
                <TextField
                  autoComplete="address-level4"
                  id="neighborhood"
                  label="Bairro"
                  maxLength={100}
                  onChange={(event) => updateAddress("neighborhood", event.target.value)}
                  required
                  value={values.address.neighborhood}
                />
                <TextField
                  autoComplete="address-level2"
                  id="city"
                  label="Cidade"
                  maxLength={100}
                  onChange={(event) => updateAddress("city", event.target.value)}
                  required
                  value={values.address.city}
                />
                <TextField
                  autoComplete="address-level1"
                  id="state"
                  label="Estado (UF)"
                  maxLength={2}
                  onChange={(event) =>
                    updateAddress("state", event.target.value.toUpperCase())
                  }
                  pattern="[A-Za-z]{2}"
                  placeholder="PR"
                  required
                  value={values.address.state}
                />
              </div>
            </section>

            {errorMessage && (
              <p className="text-sm text-destructive" role="alert">
                {errorMessage}
              </p>
            )}

            <Button className="w-full sm:w-auto" disabled={isLoading} type="submit">
              {isLoading ? "Criando conta..." : "Criar conta"}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
