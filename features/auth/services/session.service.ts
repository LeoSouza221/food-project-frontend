import type { UserRole } from "@/features/users/types/user";

export interface SessionUser {
  id: string;
  role: UserRole;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const response = await fetch("/api/auth/session", { cache: "no-store" });
  if (response.status === 401) return null;
  if (!response.ok) {
    throw new Error("Não foi possível verificar a sessão.");
  }

  const data: unknown = await response.json();
  if (!isRecord(data) || !isRecord(data.data) || !isRecord(data.data.user)) {
    throw new Error("A resposta da sessão está em um formato inválido.");
  }

  const user = data.data.user;
  if (
    typeof user.id !== "string" ||
    (user.role !== "admin" && user.role !== "customer")
  ) {
    throw new Error("A resposta da sessão está em um formato inválido.");
  }

  return { id: user.id, role: user.role };
}
