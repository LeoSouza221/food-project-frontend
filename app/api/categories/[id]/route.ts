import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ACCESS_COOKIE } from "../../../../lib/auth-session";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function isValidCategoryId(id: string): boolean {
  const parsed = Number(id);
  return Number.isInteger(parsed) && parsed > 0 && parsed <= 2_147_483_647;
}

async function forward(request: Request, id: string, method: "PATCH" | "DELETE") {
  if (!isValidCategoryId(id)) {
    return NextResponse.json({ error: "Invalid category ID" }, { status: 400 });
  }

  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const backendUrl = process.env.BACKEND_URL;
  if (!backendUrl) {
    return NextResponse.json({ error: "Backend URL not configured" }, { status: 500 });
  }

  try {
    const response = await fetch(
      `${backendUrl.replace(/\/$/, "")}/categories/${encodeURIComponent(id)}`,
      {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          ...(method === "PATCH" && { "Content-Type": "application/json" }),
        },
        ...(method === "PATCH" && { body: await request.text() }),
        cache: "no-store",
      },
    );
    const data: unknown = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json({ error: "Unable to connect to backend" }, { status: 502 });
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  return forward(request, (await params).id, "PATCH");
}

export async function DELETE(request: Request, { params }: RouteContext) {
  return forward(request, (await params).id, "DELETE");
}
