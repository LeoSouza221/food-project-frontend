import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { cookieGet, cookieDelete } = vi.hoisted(() => ({
  cookieGet: vi.fn(),
  cookieDelete: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: cookieGet, delete: cookieDelete })),
}));

import { POST } from "./route";

const makeRequest = (contentType = "application/json") =>
  new Request("http://localhost/api/auth/logout", {
    method: "POST",
    headers: { "Content-Type": contentType },
  });

beforeEach(() => {
  cookieGet.mockReset();
  cookieDelete.mockReset();
  vi.stubEnv("BACKEND_URL", "http://backend.test");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("POST /api/auth/logout", () => {
  it("revokes the refresh token and clears both cookies", async () => {
    cookieGet.mockReturnValue({ value: "refresh-token" });
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ success: true }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(makeRequest());

    expect(fetchMock).toHaveBeenCalledWith(
      "http://backend.test/auth/logout",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ refreshToken: "refresh-token" }),
      }),
    );
    expect(await response.json()).toEqual({ success: true, revoked: true });
    expect(cookieDelete).toHaveBeenCalledWith("food-project-token");
    expect(cookieDelete).toHaveBeenCalledWith("food-project-refresh-token");
  });

  it("retains cookies when revocation fails so it can be retried", async () => {
    cookieGet.mockReturnValue({ value: "refresh-token" });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 429 })));

    const response = await POST(makeRequest());

    expect(response.status).toBe(429);
    expect(cookieDelete).not.toHaveBeenCalled();
  });

  it("retains cookies if the backend is unreachable", async () => {
    cookieGet.mockReturnValue({ value: "refresh-token" });
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network error")));

    const response = await POST(makeRequest());

    expect(response.status).toBe(502);
    expect(cookieDelete).not.toHaveBeenCalled();
  });

  it("clears a legacy local session while reporting that it was not revoked", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(makeRequest());

    expect(await response.json()).toEqual({ success: true, revoked: false });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(cookieDelete).toHaveBeenCalledWith("food-project-token");
  });

  it("rejects form posts before touching the session", async () => {
    const response = await POST(makeRequest("text/plain"));

    expect(response.status).toBe(415);
    expect(cookieGet).not.toHaveBeenCalled();
  });
});
