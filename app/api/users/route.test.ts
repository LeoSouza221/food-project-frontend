import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const cookieGet = vi.hoisted(() => vi.fn());
vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: cookieGet })),
}));

import { GET } from "./route";

beforeEach(() => {
  cookieGet.mockReset();
  cookieGet.mockReturnValue({ value: "access-token" });
  vi.stubEnv("BACKEND_URL", "http://backend.test/");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("/api/users", () => {
  it("retrieves the user list using the authenticated backend request", async () => {
    const users = [{ id: "user-id", name: "Ana", role: "customer" }];
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ users }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ users });
    expect(fetchMock).toHaveBeenCalledWith(
      "http://backend.test/users",
      expect.objectContaining({ cache: "no-store" }),
    );
  });

  it("preserves backend authorization errors", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      Response.json({ error: "Forbidden" }, { status: 403 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const response = await GET();

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ error: "Forbidden" });
  });

  it("rejects requests without an access token", async () => {
    cookieGet.mockReturnValue(undefined);
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    expect((await GET()).status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
