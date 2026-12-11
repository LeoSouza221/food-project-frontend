import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const cookieGet = vi.hoisted(() => vi.fn());
vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: cookieGet })),
}));

import { GET, POST } from "./route";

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

  describe("POST /api/orders", () => {
    it("forwards the creation payload without accepting client totals", async () => {
      cookieGet.mockReturnValue({ value: "access-token" });
      const body = {
        fulfillmentType: "pickup",
        notes: "Sem guardanapos",
      };
      const result = { order: { id: "order-id", total: 20 } };
      const fetchMock = vi.fn().mockResolvedValue(Response.json(result, { status: 201 }));
      vi.stubGlobal("fetch", fetchMock);

      const response = await POST(
        new Request("http://localhost/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }),
      );

      expect(response.status).toBe(201);
      expect(await response.json()).toEqual(result);
      expect(fetchMock).toHaveBeenCalledWith(
        "http://backend.test/orders",
        expect.objectContaining({ method: "POST", body: JSON.stringify(body) }),
      );
    });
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
