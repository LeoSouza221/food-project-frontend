import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const cookieGet = vi.hoisted(() => vi.fn());
vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: cookieGet })),
}));

import { POST } from "./route";

beforeEach(() => {
  cookieGet.mockReset();
  cookieGet.mockReturnValue({ value: "access-token" });
  vi.stubEnv("BACKEND_URL", "http://backend.test/");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("POST /api/orders/preview", () => {
  it("forwards only fulfillment type and returns the server-calculated preview", async () => {
    const body = { fulfillmentType: "delivery" };
    const result = { preview: { items: [], subtotal: 10, deliveryFee: 4, total: 14 } };
    const fetchMock = vi.fn().mockResolvedValue(Response.json(result));
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(
      new Request("http://localhost/api/orders/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(result);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://backend.test/orders/preview",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify(body),
        headers: {
          Authorization: "Bearer access-token",
          "Content-Type": "application/json",
        },
      }),
    );
  });
});
