import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  revokeRefreshToken,
  sessionCookieOptions,
} from "../../../../lib/auth-session";

interface LoginRequest {
  identifier: string;
  password: string;
}

interface BackendLoginResponse {
  success: boolean;
  data: {
    user: {
      id: string;
      role: "admin" | "customer";
    };
    accessToken: string;
    refreshToken: string;
  };
}

const validateLoginRequest = (body: unknown): body is LoginRequest => {
  return (
    typeof body === "object" &&
    body !== null &&
    !Array.isArray(body) &&
    "identifier" in body &&
    "password" in body &&
    typeof body.identifier === "string" &&
    typeof body.password === "string" &&
    body.identifier.trim().length > 0 &&
    body.password.length > 0
  );
};

const validateBackendLoginResponse = (result: unknown): result is BackendLoginResponse => {
  return (
    typeof result === "object" &&
    result !== null &&
    "success" in result &&
    result.success === true &&
    "data" in result &&
    typeof result.data === "object" &&
    result.data !== null &&
    "accessToken" in result.data &&
    typeof result.data.accessToken === "string" &&
    result.data.accessToken.length > 0 &&
    "refreshToken" in result.data &&
    typeof result.data.refreshToken === "string" &&
    result.data.refreshToken.length > 0 &&
    "user" in result.data &&
    typeof result.data.user === "object" &&
    result.data.user !== null &&
    "id" in result.data.user &&
    typeof result.data.user.id === "string" &&
    "role" in result.data.user &&
    (result.data.user.role === "admin" || result.data.user.role === "customer")
  );
};

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (!validateLoginRequest(body)) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const cookieStore = await cookies();
  if (cookieStore.get(REFRESH_COOKIE)?.value) {
    return NextResponse.json(
      { error: "Encerre a sessão anterior antes de entrar novamente." },
      { status: 409 },
    );
  }

  try {
    const backendResponse = await fetch(`${process.env.BACKEND_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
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

    if (!validateBackendLoginResponse(result)) {
      return NextResponse.json({ error: "Invalid authentication response" }, { status: 502 });
    }

    if (result.data.user.role !== "admin") {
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
