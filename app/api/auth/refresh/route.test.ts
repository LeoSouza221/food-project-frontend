import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { cookieGet, cookieSet, cookieDelete } = vi.hoisted(() => ({
  cookieGet: vi.fn(),
  cookieSet: vi.fn(),
  cookieDelete: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: cookieGet, set: cookieSet, delete: cookieDelete })),
}));

import { POST } from "./route";

const request = (contentType = "application/json") =>
  new Request("http://localhost/api/auth/refresh", {
    method: "POST",
    headers: { "Content-Type": contentType },
  });

beforeEach(() => {
  cookieGet.mockReset();
  cookieSet.mockReset();
  cookieDelete.mockReset();
  cookieGet.mockReturnValue({ value: "old-refresh" });
  vi.stubEnv("BACKEND_URL", "http://backend.test/");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("POST /api/auth/refresh", () => {
  it("rotates both HttpOnly cookies without returning tokens to the browser", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({
      success: true,
      data: { accessToken: "new-access", refreshToken: "new-refresh" },
    }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(request());

    expect(fetchMock).toHaveBeenCalledWith(
      "http://backend.test/auth/refresh",
      expect.objectContaining({ body: JSON.stringify({ refreshToken: "old-refresh" }) }),
    );
    expect(await response.json()).toEqual({ success: true });
    expect(cookieSet).toHaveBeenCalledWith(
      "food-project-token", "new-access", expect.objectContaining({ httpOnly: true }),
    );
    expect(cookieSet).toHaveBeenCalledWith(
      "food-project-refresh-token", "new-refresh", expect.objectContaining({ httpOnly: true }),
    );
  });

  it("clears both cookies only when the backend rejects the refresh token", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 401 })));

    expect((await POST(request())).status).toBe(401);
    expect(cookieDelete).toHaveBeenCalledWith("food-project-token");
    expect(cookieDelete).toHaveBeenCalledWith("food-project-refresh-token");
  });

  it("retains cookies on rate limiting or backend failure", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 429 })));

    expect((await POST(request())).status).toBe(429);
    expect(cookieDelete).not.toHaveBeenCalled();
    expect(cookieSet).not.toHaveBeenCalled();
  });

  it("rejects malformed responses without replacing cookies", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({
      success: true, data: { accessToken: "new-access", refreshToken: "" },
    })));

    expect((await POST(request())).status).toBe(502);
    expect(cookieSet).not.toHaveBeenCalled();
    expect(cookieDelete).not.toHaveBeenCalled();
  });

  it("rejects form posts and missing refresh tokens", async () => {
    expect((await POST(request("text/plain"))).status).toBe(415);
    cookieGet.mockReturnValue(undefined);
    expect((await POST(request())).status).toBe(401);
  });
});
