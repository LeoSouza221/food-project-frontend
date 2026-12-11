import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { cookieSet, cookieGet } = vi.hoisted(() => ({
  cookieSet: vi.fn(),
  cookieGet: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ set: cookieSet, get: cookieGet })),
}));

import { POST } from "./route";

const makeRequest = (body: unknown) =>
  new Request("http://localhost/api/auth/customer-login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

const credentials = { identifier: "customer@example.com", password: "password" };

beforeEach(() => {
  cookieSet.mockReset();
  cookieGet.mockReset();
  vi.stubEnv("BACKEND_URL", "http://backend.test");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("POST /api/auth/customer-login", () => {
  it("accepts customers and stores their tokens in HttpOnly cookies", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json({
          success: true,
          data: {
            user: { id: "customer-id", role: "customer" },
            accessToken: "access-token",
            refreshToken: "refresh-token",
          },
        }),
      ),
    );

    const response = await POST(makeRequest(credentials));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      success: true,
      data: { user: { id: "customer-id", role: "customer" } },
    });
    expect(cookieSet).toHaveBeenCalledWith(
      "food-project-token",
      "access-token",
      expect.objectContaining({ httpOnly: true }),
    );
    expect(cookieSet).toHaveBeenCalledWith(
      "food-project-refresh-token",
      "refresh-token",
      expect.objectContaining({ httpOnly: true }),
    );
  });

  it("rejects admin accounts and revokes the rejected backend session", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({
          success: true,
          data: {
            user: { id: "admin-id", role: "admin" },
            accessToken: "access-token",
            refreshToken: "admin-refresh",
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
      expect.objectContaining({
        body: JSON.stringify({ refreshToken: "admin-refresh" }),
      }),
    );
  });
});
