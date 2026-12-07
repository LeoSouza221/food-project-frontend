import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { cookieSet, cookieGet } = vi.hoisted(() => ({
  cookieSet: vi.fn(),
  cookieGet: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ set: cookieSet, get: cookieGet })),
}));

import { POST } from "./route";

const makeRequest = (body: unknown) =>
  new NextRequest("http://localhost/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

const credentials = { identifier: "admin@example.com", password: "password" };

beforeEach(() => {
  cookieSet.mockReset();
  cookieGet.mockReset();
  vi.stubEnv("BACKEND_URL", "http://backend.test");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("POST /api/auth/login", () => {
  it("accepts the backend accessToken and stores it in an HttpOnly cookie", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      Response.json({
        success: true,
        data: {
          user: { id: "admin-id", role: "admin", email: "private@example.com" },
          accessToken: "access-token",
          refreshToken: "refresh-token",
        },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(makeRequest(credentials));

    expect(fetchMock).toHaveBeenCalledWith(
      "http://backend.test/auth/login",
      expect.objectContaining({ method: "POST", body: JSON.stringify(credentials) }),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      success: true,
      data: { user: { id: "admin-id", role: "admin" } },
    });
    expect(cookieSet).toHaveBeenCalledWith(
      "food-project-token",
      "access-token",
      expect.objectContaining({ httpOnly: true, sameSite: "lax", maxAge: 900 }),
    );
    expect(cookieSet).toHaveBeenCalledWith(
      "food-project-refresh-token",
      "refresh-token",
      expect.objectContaining({ httpOnly: true, sameSite: "lax", maxAge: 604800 }),
    );
  });

  it.each([
    { token: "legacy-token" },
    { accessToken: "" },
    { accessToken: 123 },
  ])("rejects malformed or legacy token responses", async (tokens) => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json({
          success: true,
          data: { user: { id: "admin-id", role: "admin" }, refreshToken: "refresh", ...tokens },
        }),
      ),
    );

    const response = await POST(makeRequest(credentials));

    expect(response.status).toBe(502);
    expect(cookieSet).not.toHaveBeenCalled();
  });

  it("rejects a response without a refresh token", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json({
          success: true,
          data: { user: { id: "admin-id", role: "admin" }, accessToken: "access-token" },
        }),
      ),
    );

    expect((await POST(makeRequest(credentials))).status).toBe(502);
    expect(cookieSet).not.toHaveBeenCalled();
  });

  it("rejects customer access without setting an administrative cookie", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(
        Response.json({
          success: true,
          data: {
            user: { id: "customer-id", role: "customer" },
            accessToken: "access-token",
            refreshToken: "customer-refresh",
          },
        }),
      )
      .mockResolvedValueOnce(Response.json({ success: true }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(makeRequest(credentials));

    expect(response.status).toBe(403);
    expect(cookieSet).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenLastCalledWith(
      "http://backend.test/auth/logout",
      expect.objectContaining({ body: JSON.stringify({ refreshToken: "customer-refresh" }) }),
    );
  });

  it("reports failure to revoke a rejected customer session", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({
        success: true,
        data: {
          user: { id: "customer-id", role: "customer" },
          accessToken: "access-token",
          refreshToken: "customer-refresh",
        },
      }))
      .mockResolvedValueOnce(new Response(null, { status: 429 }));
    vi.stubGlobal("fetch", fetchMock);
    const log = vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await POST(makeRequest(credentials));

    expect(response.status).toBe(502);
    expect(cookieSet).not.toHaveBeenCalled();
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });

  it("does not overwrite an existing refresh token", async () => {
    cookieGet.mockReturnValue({ value: "previous-refresh" });
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    expect((await POST(makeRequest(credentials))).status).toBe(409);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(cookieSet).not.toHaveBeenCalled();
  });

  it("preserves invalid-credentials errors", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({}, { status: 401 })));

    const response = await POST(makeRequest(credentials));

    expect(response.status).toBe(401);
    expect(cookieSet).not.toHaveBeenCalled();
  });
});
