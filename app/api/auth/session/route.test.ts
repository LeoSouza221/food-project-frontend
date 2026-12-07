import { beforeEach, describe, expect, it, vi } from "vitest";

const getCurrentUser = vi.hoisted(() => vi.fn());
vi.mock("../../../../lib/dal", () => ({ getCurrentUser }));

import { GET } from "./route";

beforeEach(() => {
  getCurrentUser.mockReset();
});

describe("GET /api/auth/session", () => {
  it("only confirms administrative sessions", async () => {
    getCurrentUser.mockResolvedValue({ id: "admin", role: "admin" });
    expect((await GET()).status).toBe(200);
    getCurrentUser.mockResolvedValue({ id: "customer", role: "customer" });
    expect((await GET()).status).toBe(403);
    getCurrentUser.mockResolvedValue(null);
    expect((await GET()).status).toBe(401);
  });
});
