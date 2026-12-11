import { authenticatedFetch } from "@/lib/client-session";
import type { GetUsersResponse, User } from "../types/user";

export class UserRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "UserRequestError";
  }
}

async function userRequest<T>(url: string): Promise<T> {
  const response = await authenticatedFetch(url, { cache: "no-store" });
  const data: unknown = await response.json();
  if (response.ok) return data as T;

  const backendMessage =
    typeof data === "object" && data !== null && "error" in data && typeof data.error === "string"
      ? data.error
      : "";
  const message =
    response.status === 404
      ? "O usuário não foi encontrado."
      : backendMessage || "Não foi possível carregar os usuários.";
  throw new UserRequestError(message, response.status);
}

export async function getUsers(): Promise<GetUsersResponse> {
  return userRequest<GetUsersResponse>("/api/users");
}

export async function getUser(id: string): Promise<User> {
  const response = await userRequest<{ user: User }>(`/api/users/${encodeURIComponent(id)}`);
  return response.user;
}
