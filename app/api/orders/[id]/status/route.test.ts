import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const cookieGet = vi.hoisted(() => vi.fn());
vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: cookieGet })),
}));

import { PATCH } from "./route";

const orderId = "8d6ac1c8-309c-4c0a-ae92-c817e70a0ff0";
const context = (id: string) => ({ params: Promise.resolve({ id }) });

beforeEach(() => {
  cookieGet.mockReset();
  cookieGet.mockReturnValue({ value: "access-token" });
  vi.stubEnv("BACKEND_URL", "http://backend.test/");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("/api/orders/[id]/status", () => {
  it("forwards status changes and preserves backend conflicts", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      Response.json({ error: "Order status transition is not allowed" }, { status: 409 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const body = JSON.stringify({ status: "ready" });

    const response = await PATCH(
      new Request("http://localhost", { method: "PATCH", body }),
      context(orderId),
    );

    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ error: "Order status transition is not allowed" });
    expect(fetchMock).toHaveBeenCalledWith(
      `http://backend.test/orders/${orderId}/status`,
      expect.objectContaining({ method: "PATCH", body }),
    );
  });

  it("rejects malformed IDs before contacting the backend", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    expect(
      (await PATCH(new Request("http://localhost"), context("invalid"))).status,
    ).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects requests without an access token", async () => {
    cookieGet.mockReturnValue(undefined);
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    expect(
      (await PATCH(new Request("http://localhost"), context(orderId))).status,
    ).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
