import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ACCESS_COOKIE, REFRESH_COOKIE, revokeRefreshToken } from "../../../../lib/auth-session";

export async function POST(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return NextResponse.json({ error: "Invalid content type" }, { status: 415 });
  }

  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_COOKIE)?.value;

  if (refreshToken) {
    try {
      const response = await revokeRefreshToken(refreshToken);
      if (!response.ok) {
        return NextResponse.json(
          { error: "Não foi possível encerrar a sessão. Tente novamente." },
          { status: response.status === 429 ? 429 : 502 },
        );
      }
    } catch {
      return NextResponse.json(
        { error: "Não foi possível conectar ao serviço de autenticação." },
        { status: 502 },
      );
    }
  }

  cookieStore.delete(ACCESS_COOKIE);
  cookieStore.delete(REFRESH_COOKIE);
  return NextResponse.json({ success: true, revoked: Boolean(refreshToken) });
}
