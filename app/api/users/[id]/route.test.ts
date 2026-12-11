import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const cookieGet = vi.hoisted(() => vi.fn());
vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: cookieGet })),
}));

import { GET } from "./route";

const userId = "8d6ac1c8-309c-4c0a-ae92-c817e70a0ff0";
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

describe("/api/users/[id]", () => {
  it("retrieves a user through the authenticated backend request", async () => {
    const user = { id: userId, name: "Ana", email: "ana@example.com", role: "customer" };
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ user }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET(new Request("http://localhost"), context(userId));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ user });
    expect(fetchMock).toHaveBeenCalledWith(
      `http://backend.test/users/${userId}`,
      expect.objectContaining({ cache: "no-store" }),
    );
  });

  it("rejects malformed IDs before contacting the backend", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    expect((await GET(new Request("http://localhost"), context("invalid"))).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects requests without an access token", async () => {
    cookieGet.mockReturnValue(undefined);
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    expect((await GET(new Request("http://localhost"), context(userId))).status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("preserves the backend not-found response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(Response.json({ error: "User not found" }, { status: 404 })),
    );

    const response = await GET(new Request("http://localhost"), context(userId));

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: "User not found" });
  });
});
