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

describe("/api/products", () => {
  it("lists products publicly without forwarding an access token", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ products: [] }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ products: [] });
    expect(cookieGet).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledWith(
      "http://backend.test/products",
      expect.objectContaining({ cache: "no-store" }),
    );
  });

  it("keeps product creation authenticated with the HttpOnly access cookie", async () => {
    cookieGet.mockReturnValue({ value: "access-token" });
    const fetchMock = vi.fn().mockResolvedValue(
      Response.json({ product: { id: "product-id" } }, { status: 201 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const body = JSON.stringify({ name: "Suco", price: 8, category: 1 });

    const response = await POST(
      new Request("http://localhost/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      }),
    );

    expect(response.status).toBe(201);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://backend.test/products",
      expect.objectContaining({
        method: "POST",
        body,
        headers: expect.objectContaining({ Authorization: "Bearer access-token" }),
      }),
    );
  });

  it("rejects product creation without an access cookie", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(
      new Request("http://localhost/api/products", {
        method: "POST",
        body: JSON.stringify({ name: "Suco", price: 8, category: 1 }),
      }),
    );

    expect(response.status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
