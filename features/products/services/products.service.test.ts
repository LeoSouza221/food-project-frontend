import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const authenticatedFetch = vi.hoisted(() => vi.fn());
vi.mock("@/lib/client-session", () => ({ authenticatedFetch }));

import { getProducts } from "./products.service";

beforeEach(() => {
  authenticatedFetch.mockReset();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("getProducts", () => {
  it("uses the public catalog endpoint without session recovery", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ products: [] }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(getProducts()).resolves.toEqual({ products: [] });

    expect(fetchMock).toHaveBeenCalledWith("/api/products", { cache: "no-store" });
    expect(authenticatedFetch).not.toHaveBeenCalled();
  });
});
