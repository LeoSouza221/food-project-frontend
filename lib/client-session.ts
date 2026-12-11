const SESSION_LOCK = "food-project-session";

export async function withSessionLock<T>(action: () => Promise<T>): Promise<T> {
  if (!navigator.locks) return action();
  return navigator.locks.request(SESSION_LOCK, action);
}

async function restoreSessionLocked(): Promise<boolean> {
  const current = await fetch("/api/auth/session", { cache: "no-store" });
  if (current.ok) return true;
  if (current.status === 403) return false;
  if (current.status !== 401) {
    throw new Error("Não foi possível verificar sua sessão. Tente novamente.");
  }

  const response = await fetch("/api/auth/refresh", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
  });
  if (response.status === 401) return false;
  if (response.status === 429) {
    throw new Error("Muitas tentativas de autenticação. Aguarde e tente novamente.");
  }
  if (!response.ok) throw new Error("Não foi possível renovar sua sessão. Tente novamente.");
  return true;
}

export async function restoreSession(): Promise<boolean> {
  if (!navigator.locks) {
    throw new Error("Seu navegador não permite renovar a sessão com segurança. Entre novamente.");
  }
  return withSessionLock(restoreSessionLocked);
}

export async function authenticatedFetch(
  url: string,
  init?: RequestInit,
  loginPath = "/admin/login",
): Promise<Response> {
  return withSessionLock(async () => {
    const response = await fetch(url, init);
    if (response.status !== 401) return response;
    if (!navigator.locks) {
      throw new Error("Seu navegador não permite renovar a sessão com segurança. Entre novamente.");
    }
    if (!(await restoreSessionLocked())) {
      window.location.replace(loginPath);
      return response;
    }
    const retry = await fetch(url, init);
    if (retry.status === 401) window.location.replace(loginPath);
    return retry;
  });
}
