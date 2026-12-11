import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getSessionUser } from "./session.service";

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("getSessionUser", () => {
  it("returns the authenticated user and role", async () => {
    fetchMock.mockResolvedValue(
      Response.json({
        success: true,
        data: { user: { id: "user-id", role: "customer" } },
      }),
    );

    await expect(getSessionUser()).resolves.toEqual({
      id: "user-id",
      role: "customer",
    });
    expect(fetchMock).toHaveBeenCalledWith("/api/auth/session", { cache: "no-store" });
  });

  it("returns null when there is no authenticated session", async () => {
    fetchMock.mockResolvedValue(Response.json({ error: "Unauthorized" }, { status: 401 }));

    await expect(getSessionUser()).resolves.toBeNull();
  });

  it("surfaces unexpected session response failures", async () => {
    fetchMock.mockResolvedValue(Response.json({ error: "Unavailable" }, { status: 503 }));

    await expect(getSessionUser()).rejects.toThrow("Não foi possível verificar a sessão.");
  });
});
