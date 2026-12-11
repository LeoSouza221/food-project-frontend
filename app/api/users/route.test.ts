import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const cookieGet = vi.hoisted(() => vi.fn());
vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: cookieGet })),
}));

import { GET, POST } from "./route";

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
  it("creates a customer through the public backend endpoint", async () => {
    const body = {
      name: "Ana",
      email: "ana@example.com",
      phone: "11987654321",
      password: "password123",
      address: {
        street: "Rua A",
        number: "1",
        city: "Curitiba",
        state: "PR",
        neighborhood: "Centro",
      },
    };
    const result = { message: "User created", user: { id: "user-id", role: "customer" } };
    const fetchMock = vi.fn().mockResolvedValue(Response.json(result, { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await POST(
      new Request("http://localhost/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    );

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual(result);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://backend.test/users",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify(body),
        cache: "no-store",
      }),
    );
  });

  it("preserves registration conflicts from the backend", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json({ error: "Email or phone already exists" }, { status: 409 }),
      ),
    );

    const response = await POST(
      new Request("http://localhost/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      }),
    );

    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ error: "Email or phone already exists" });
  });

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
