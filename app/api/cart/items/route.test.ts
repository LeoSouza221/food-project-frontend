import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const cookieGet = vi.hoisted(() => vi.fn());
vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: cookieGet })),
}));

import { POST } from "./route";

beforeEach(() => {
  cookieGet.mockReset();
  cookieGet.mockReturnValue({ value: "access-token" });
  vi.stubEnv("BACKEND_URL", "http://backend.test");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("POST /api/cart/items", () => {
  it("forwards the product and quantity without trusting client totals", async () => {
    const body = { productId: "8d6ac1c8-309c-4c0a-ae92-c817e70a0ff0", quantity: 2 };
    const result = { cart: { items: [], total: 0 } };
    const fetchMock = vi.fn().mockResolvedValue(Response.json(result, { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(
      new Request("http://localhost/api/cart/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    );

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual(result);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://backend.test/cart/items",
      expect.objectContaining({
        method: "POST",
        headers: {
          Authorization: "Bearer access-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }),
    );
  });
});
