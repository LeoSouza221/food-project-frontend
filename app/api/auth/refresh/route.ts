import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ACCESS_COOKIE, REFRESH_COOKIE, sessionCookieOptions } from "../../../../lib/auth-session";

interface RefreshResponse {
  success: true;
  data: { accessToken: string; refreshToken: string };
}

function isRefreshResponse(value: unknown): value is RefreshResponse {
  if (
    typeof value !== "object" ||
    value === null ||
    !("success" in value) ||
    value.success !== true ||
    !("data" in value) ||
    typeof value.data !== "object" ||
    value.data === null
  ) {
    return false;
  }
  const data = value.data;
  return (
    "accessToken" in data &&
    typeof data.accessToken === "string" &&
    data.accessToken.length > 0 &&
    "refreshToken" in data &&
    typeof data.refreshToken === "string" &&
    data.refreshToken.length > 0
  );
}

export async function POST(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return NextResponse.json({ error: "Invalid content type" }, { status: 415 });
  }

  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_COOKIE)?.value;
  if (!refreshToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!process.env.BACKEND_URL) {
    return NextResponse.json({ error: "Backend URL not configured" }, { status: 500 });
  }

  try {
    const response = await fetch(`${process.env.BACKEND_URL.replace(/\/$/, "")}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
      cache: "no-store",
    });

    if (response.status === 401) {
      cookieStore.delete(ACCESS_COOKIE);
      cookieStore.delete(REFRESH_COOKIE);
      return NextResponse.json({ error: "Session expired" }, { status: 401 });
    }
    if (!response.ok) {
      return NextResponse.json(
        { error: "Unable to refresh session" },
        { status: response.status === 429 ? 429 : 502 },
      );
    }

    const result: unknown = await response.json();
    if (!isRefreshResponse(result)) {
      return NextResponse.json({ error: "Invalid refresh response" }, { status: 502 });
    }

    cookieStore.set(ACCESS_COOKIE, result.data.accessToken, {
      ...sessionCookieOptions,
      maxAge: 15 * 60,
    });
    cookieStore.set(REFRESH_COOKIE, result.data.refreshToken, {
      ...sessionCookieOptions,
      maxAge: 7 * 24 * 60 * 60,
    });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Authentication service unavailable" }, { status: 502 });
  }
}
