import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const cookieGet = vi.hoisted(() => vi.fn());
vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: cookieGet })),
}));

import { DELETE, GET, PATCH } from "./route";

const productId = "8d6ac1c8-309c-4c0a-ae92-c817e70a0ff0";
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

describe("/api/products/[id]", () => {
  it("retrieves a product using the authenticated backend request", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      Response.json({ product: { id: productId, name: "Suco", price: 8, category: 1 } }),
    );
    vi.stubGlobal("fetch", fetchMock);

    expect((await GET(new Request("http://localhost"), context(productId))).status).toBe(200);
    expect(fetchMock).toHaveBeenCalledWith(
      `http://backend.test/products/${productId}`,
      expect.objectContaining({ method: "GET" }),
    );
  });

  it("forwards product updates and preserves backend validation errors", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      Response.json({ error: "Invalid product data or update failed" }, { status: 400 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const body = JSON.stringify({ price: 12.5 });

    const response = await PATCH(
      new Request("http://localhost", { method: "PATCH", body }),
      context(productId),
    );

    expect(response.status).toBe(400);
    expect(fetchMock).toHaveBeenCalledWith(
      `http://backend.test/products/${productId}`,
      expect.objectContaining({ method: "PATCH", body }),
    );
  });

  it("preserves the conflict when a product is present in a cart", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json({ error: "Product is in one or more carts" }, { status: 409 }),
      ),
    );

    const response = await DELETE(new Request("http://localhost"), context(productId));

    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ error: "Product is in one or more carts" });
  });

  it("rejects malformed IDs before contacting the backend", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    expect((await DELETE(new Request("http://localhost"), context("1"))).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects requests without an access token", async () => {
    cookieGet.mockReturnValue(undefined);
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    expect((await GET(new Request("http://localhost"), context(productId))).status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
