import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const cookieGet = vi.hoisted(() => vi.fn());
vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: cookieGet })),
}));

import { GET } from "./route";

beforeEach(() => {
  cookieGet.mockReset();
  vi.stubEnv("BACKEND_URL", "http://backend.test/");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("GET /api/orders", () => {
  it("forwards the authenticated backend response without exposing the token", async () => {
    cookieGet.mockReturnValue({ value: "access-token" });
    const fetchMock = vi.fn().mockResolvedValue(
      Response.json({ orders: [{ id: "order-id", status: "pending" }] }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET();

    expect(fetchMock).toHaveBeenCalledWith(
      "http://backend.test/orders",
      expect.objectContaining({
        headers: { Authorization: "Bearer access-token" },
        cache: "no-store",
      }),
    );
    expect(await response.json()).toEqual({ orders: [{ id: "order-id", status: "pending" }] });
  });

  it("rejects requests without a token", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    expect((await GET()).status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("preserves backend authorization errors for session recovery", async () => {
    cookieGet.mockReturnValue({ value: "expired-token" });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(
      Response.json({ error: "Unauthorized" }, { status: 401 }),
    ));

    expect((await GET()).status).toBe(401);
  });

  it("reports backend connectivity failures", async () => {
    cookieGet.mockReturnValue({ value: "access-token" });
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network error")));

    expect((await GET()).status).toBe(502);
  });
});
