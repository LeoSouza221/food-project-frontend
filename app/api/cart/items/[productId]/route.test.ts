import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const cookieGet = vi.hoisted(() => vi.fn());
vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: cookieGet })),
}));

import { DELETE, PATCH } from "./route";

const productId = "8d6ac1c8-309c-4c0a-ae92-c817e70a0ff0";
const context = (id: string) => ({ params: Promise.resolve({ productId: id }) });

beforeEach(() => {
  cookieGet.mockReset();
  cookieGet.mockReturnValue({ value: "access-token" });
  vi.stubEnv("BACKEND_URL", "http://backend.test");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("/api/cart/items/[productId]", () => {
  it("validates the product ID before updating quantity", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const response = await PATCH(
      new Request("http://localhost", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: 3 }),
      }),
      context("invalid"),
    );

    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("forwards quantity changes and removal to the matching backend paths", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ cart: { items: [], total: 0 } }))
      .mockResolvedValueOnce(Response.json({ cart: { items: [], total: 0 } }));
    vi.stubGlobal("fetch", fetchMock);

    const patch = await PATCH(
      new Request("http://localhost", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: 3 }),
      }),
      context(productId),
    );
    const remove = await DELETE(new Request("http://localhost"), context(productId));

    expect(patch.status).toBe(200);
    expect(remove.status).toBe(200);
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      `http://backend.test/cart/items/${productId}`,
      expect.objectContaining({ method: "PATCH", body: JSON.stringify({ quantity: 3 }) }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      `http://backend.test/cart/items/${productId}`,
      expect.objectContaining({ method: "DELETE" }),
    );
  });
});
