import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ACCESS_COOKIE } from "./auth-session";

type BackendMethod = "GET" | "POST" | "PATCH" | "DELETE";

export async function proxyAuthenticatedBackendRequest(
  path: string,
  method: BackendMethod = "GET",
  body?: string,
) {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const backendUrl = process.env.BACKEND_URL;
  if (!backendUrl) {
    return NextResponse.json({ error: "Backend URL not configured" }, { status: 500 });
  }

  try {
    const hasBody = method === "POST" || method === "PATCH";
    const response = await fetch(`${backendUrl.replace(/\/$/, "")}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(hasBody && { "Content-Type": "application/json" }),
      },
      ...(hasBody && { body }),
      cache: "no-store",
    });
    const data: unknown = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json({ error: "Unable to connect to backend" }, { status: 502 });
  }
}
