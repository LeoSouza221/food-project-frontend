import { beforeEach, describe, expect, it, vi } from "vitest";

const getCurrentUser = vi.hoisted(() => vi.fn());
vi.mock("../../../../lib/dal", () => ({ getCurrentUser }));

import { GET } from "./route";

beforeEach(() => {
  getCurrentUser.mockReset();
});

describe("GET /api/auth/session", () => {
  it.each([
    { id: "admin", role: "admin" },
    { id: "customer", role: "customer" },
  ])("returns authenticated session data for $role", async (user) => {
    getCurrentUser.mockResolvedValue(user);
    const response = await GET();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ success: true, data: { user } });
  });

  it("rejects requests without an authenticated user", async () => {
    getCurrentUser.mockResolvedValue(null);
    expect((await GET()).status).toBe(401);
  });
});
