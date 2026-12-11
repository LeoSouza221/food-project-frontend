import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  revokeRefreshToken,
  sessionCookieOptions,
} from "./auth-session";

type UserRole = "admin" | "customer";

interface LoginRequest {
  identifier: string;
  password: string;
}

interface BackendLoginResponse {
  success: true;
  data: {
    user: {
      id: string;
      role: UserRole;
    };
    accessToken: string;
    refreshToken: string;
  };
}

const isLoginRequest = (body: unknown): body is LoginRequest =>
  typeof body === "object" &&
  body !== null &&
  !Array.isArray(body) &&
  "identifier" in body &&
  "password" in body &&
  typeof body.identifier === "string" &&
  typeof body.password === "string" &&
  body.identifier.trim().length > 0 &&
  body.password.length > 0;

const isBackendLoginResponse = (result: unknown): result is BackendLoginResponse => {
  if (typeof result !== "object" || result === null || !("data" in result)) return false;
  const { data } = result;

  return (
    "success" in result &&
    result.success === true &&
    typeof data === "object" &&
    data !== null &&
    "accessToken" in data &&
    typeof data.accessToken === "string" &&
    data.accessToken.length > 0 &&
    "refreshToken" in data &&
    typeof data.refreshToken === "string" &&
    data.refreshToken.length > 0 &&
    "user" in data &&
    typeof data.user === "object" &&
    data.user !== null &&
    "id" in data.user &&
    typeof data.user.id === "string" &&
    "role" in data.user &&
    (data.user.role === "admin" || data.user.role === "customer")
  );
};

export async function handleLogin(request: Request, allowedRole: UserRole) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (!isLoginRequest(body)) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const cookieStore = await cookies();
  if (cookieStore.get(REFRESH_COOKIE)?.value) {
    return NextResponse.json(
      { error: "Encerre a sessão anterior antes de entrar novamente." },
      { status: 409 },
    );
  }

  const backendUrl = process.env.BACKEND_URL;
  if (!backendUrl) {
    return NextResponse.json({ error: "Backend URL not configured" }, { status: 500 });
  }

  try {
    const backendResponse = await fetch(`${backendUrl.replace(/\/$/, "")}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    if (!backendResponse.ok) {
      if (backendResponse.status === 401) {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
      }

      return NextResponse.json(
        { error: "Unable to authenticate" },
        {
          status:
            backendResponse.status >= 400 && backendResponse.status < 500
              ? backendResponse.status
              : 502,
        },
      );
    }

    const result: unknown = await backendResponse.json();
    if (!isBackendLoginResponse(result)) {
      return NextResponse.json({ error: "Invalid authentication response" }, { status: 502 });
    }

    if (result.data.user.role !== allowedRole) {
      const revokeResponse = await revokeRefreshToken(result.data.refreshToken);
      if (!revokeResponse.ok) {
        console.error("Unable to revoke rejected login session", revokeResponse.status);
        return NextResponse.json(
          { error: "Não foi possível encerrar a sessão recusada." },
          { status: 502 },
        );
      }
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    cookieStore.set(ACCESS_COOKIE, result.data.accessToken, {
      ...sessionCookieOptions,
      maxAge: 15 * 60,
    });
    cookieStore.set(REFRESH_COOKIE, result.data.refreshToken, {
      ...sessionCookieOptions,
      maxAge: 7 * 24 * 60 * 60,
    });

    return NextResponse.json({
      success: true,
      data: {
        user: { id: result.data.user.id, role: result.data.user.role },
      },
    });
  } catch {
    return NextResponse.json({ error: "Authentication service unavailable" }, { status: 502 });
  }
}
