import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const authenticatedFetch = vi.hoisted(() => vi.fn());
vi.mock("@/lib/client-session", () => ({ authenticatedFetch }));

import { getCategories } from "./categories.service";

beforeEach(() => {
  authenticatedFetch.mockReset();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("getCategories", () => {
  it("uses the public catalog endpoint without session recovery", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ categories: [] }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(getCategories()).resolves.toEqual({ categories: [] });

    expect(fetchMock).toHaveBeenCalledWith("/api/categories", { cache: "no-store" });
    expect(authenticatedFetch).not.toHaveBeenCalled();
  });
});
