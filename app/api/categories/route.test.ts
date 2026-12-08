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

describe("/api/categories", () => {
  it("lists categories using the HttpOnly access cookie", async () => {
    cookieGet.mockReturnValue({ value: "access-token" });
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ categories: [] }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET();

    expect(fetchMock).toHaveBeenCalledWith(
      "http://backend.test/categories",
      expect.objectContaining({ headers: { Authorization: "Bearer access-token" } }),
    );
    expect(response.status).toBe(200);
  });

  it("creates categories without accepting unauthenticated requests", async () => {
    const request = new Request("http://localhost/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Sobremesas" }),
    });
    cookieGet.mockReturnValue({ value: "access-token" });
    const fetchMock = vi.fn().mockResolvedValue(Response.json(
      { category: { id: 2, name: "Sobremesas" } },
      { status: 201 },
    ));
    vi.stubGlobal("fetch", fetchMock);

    expect((await POST(request)).status).toBe(201);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://backend.test/categories",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ name: "Sobremesas" }),
        headers: expect.objectContaining({ Authorization: "Bearer access-token" }),
      }),
    );

    cookieGet.mockReturnValue(undefined);
    expect((await POST(request)).status).toBe(401);
  });
});
