import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const cookieGet = vi.hoisted(() => vi.fn());
vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: cookieGet })),
}));

import { DELETE, PATCH } from "./route";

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

describe("/api/categories/[id]", () => {
  it("forwards category updates and preserves backend responses", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      Response.json({ error: "Invalid category data" }, { status: 400 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const request = new Request("http://localhost/api/categories/4", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Nova categoria" }),
    });

    const response = await PATCH(request, context("4"));

    expect(response.status).toBe(400);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://backend.test/categories/4",
      expect.objectContaining({ method: "PATCH", body: JSON.stringify({ name: "Nova categoria" }) }),
    );
  });

  it("keeps the conflict response when a category has linked products", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(Response.json(
        { error: "Category has linked products" },
        { status: 409 },
      )),
    );

    const response = await DELETE(new Request("http://localhost"), context("4"));

    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ error: "Category has linked products" });
  });

  it("rejects malformed IDs before contacting the backend", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    expect((await DELETE(new Request("http://localhost"), context("0"))).status).toBe(400);
    expect((await PATCH(new Request("http://localhost"), context("1.5"))).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
