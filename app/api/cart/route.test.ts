import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const cookieGet = vi.hoisted(() => vi.fn());
vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: cookieGet })),
}));

import { DELETE, GET } from "./route";

beforeEach(() => {
  cookieGet.mockReset();
  cookieGet.mockReturnValue({ value: "access-token" });
  vi.stubEnv("BACKEND_URL", "http://backend.test/");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("/api/cart", () => {
  it("retrieves the authenticated user's cart", async () => {
    const cart = { items: [], total: 0 };
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ cart }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ cart });
    expect(fetchMock).toHaveBeenCalledWith(
      "http://backend.test/cart",
      expect.objectContaining({
        method: "GET",
        headers: { Authorization: "Bearer access-token" },
        cache: "no-store",
      }),
    );
  });

  it("clears the authenticated user's cart", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ cart: { items: [], total: 0 } }));
    vi.stubGlobal("fetch", fetchMock);

    expect((await DELETE()).status).toBe(200);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://backend.test/cart",
      expect.objectContaining({ method: "DELETE" }),
    );
  });

  it("rejects requests without an access token", async () => {
    cookieGet.mockReturnValue(undefined);
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    expect((await GET()).status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
