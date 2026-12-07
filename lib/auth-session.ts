export const ACCESS_COOKIE = "food-project-token";
export const REFRESH_COOKIE = "food-project-refresh-token";

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

export async function revokeRefreshToken(refreshToken: string): Promise<Response> {
  if (!process.env.BACKEND_URL) {
    throw new Error("Backend URL not configured");
  }

  return fetch(`${process.env.BACKEND_URL.replace(/\/$/, "")}/auth/logout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
    cache: "no-store",
  });
}
