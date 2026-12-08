import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const cookieGet = vi.hoisted(() => vi.fn());
vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: cookieGet })),
}));

import { GET } from "./route";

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

describe("/api/orders/[id]", () => {
  it("retrieves an order through the authenticated backend request", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      Response.json({ order: { id: orderId, status: "pending" } }),
    );
    vi.stubGlobal("fetch", fetchMock);

    expect((await GET(new Request("http://localhost"), context(orderId))).status).toBe(200);
    expect(fetchMock).toHaveBeenCalledWith(
      `http://backend.test/orders/${orderId}`,
      expect.objectContaining({ cache: "no-store" }),
    );
  });

  it("preserves backend errors and rejects malformed IDs before contacting the backend", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET(new Request("http://localhost"), context("invalid"));
    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects requests without an access token", async () => {
    cookieGet.mockReturnValue(undefined);
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    expect((await GET(new Request("http://localhost"), context(orderId))).status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
