import { afterEach, describe, expect, it, vi } from "vitest";
import { authenticatedFetch, restoreSession, withSessionLock } from "./client-session";

function installLocks() {
  let tail = Promise.resolve();
  const request = vi.fn((_name: string, callback: () => Promise<unknown>) => {
    const result = tail.then(callback);
    tail = result.then(() => undefined, () => undefined);
    return result;
  });
  vi.stubGlobal("navigator", { locks: { request } });
  return request;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("session recovery", () => {
  it("serializes concurrent recovery and rotates only once", async () => {
    installLocks();
    let restored = false;
    const fetchMock = vi.fn(async (url: string) => {
      if (url === "/api/auth/session") {
        return new Response(null, { status: restored ? 200 : 401 });
      }
      if (url === "/api/auth/refresh") {
        restored = true;
        return new Response(null, { status: 200 });
      }
      throw new Error("Unexpected request");
    });
    vi.stubGlobal("fetch", fetchMock);

    expect(await Promise.all([restoreSession(), restoreSession()])).toEqual([true, true]);
    expect(fetchMock.mock.calls.filter(([url]) => url === "/api/auth/refresh")).toHaveLength(1);
  });

  it("retries an unauthorized request after recovery", async () => {
    installLocks();
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(new Response(null, { status: 200 }))
      .mockResolvedValueOnce(new Response("ok", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await authenticatedFetch("/api/products", { method: "GET" });

    expect(await response.text()).toBe("ok");
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      "/api/products", "/api/auth/session", "/api/auth/refresh", "/api/products",
    ]);
  });

  it("does not start logout while an authenticated request is in flight", async () => {
    installLocks();
    let finishRequest!: (response: Response) => void;
    const fetchMock = vi.fn().mockReturnValue(new Promise<Response>((resolve) => {
      finishRequest = resolve;
    }));
    vi.stubGlobal("fetch", fetchMock);
    const protectedRequest = authenticatedFetch("/api/products");
    const logout = vi.fn().mockResolvedValue(undefined);
    const logoutRequest = withSessionLock(logout);

    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledOnce());
    expect(logout).not.toHaveBeenCalled();
    finishRequest(new Response(null, { status: 200 }));
    await Promise.all([protectedRequest, logoutRequest]);
    expect(logout).toHaveBeenCalledOnce();
  });

  it("surfaces rate limiting instead of treating it as a logged-out session", async () => {
    installLocks();
    vi.stubGlobal("fetch", vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(new Response(null, { status: 429 })));

    await expect(restoreSession()).rejects.toThrow("Muitas tentativas");
  });

  it("redirects to login when the refresh token has expired", async () => {
    installLocks();
    const replace = vi.fn();
    vi.stubGlobal("window", { location: { replace } });
    vi.stubGlobal("fetch", vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(new Response(null, { status: 401 })));

    expect((await authenticatedFetch("/api/products")).status).toBe(401);
    expect(replace).toHaveBeenCalledWith("/admin/login");
  });

  it("redirects customer requests to customer login after session expiration", async () => {
    installLocks();
    const replace = vi.fn();
    vi.stubGlobal("window", { location: { replace } });
    vi.stubGlobal("fetch", vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(new Response(null, { status: 401 })));

    await authenticatedFetch("/api/cart", undefined, "/login");

    expect(replace).toHaveBeenCalledWith("/login");
  });

  it("does not rotate tokens without cross-tab locking", async () => {
    vi.stubGlobal("navigator", {});
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    await expect(restoreSession()).rejects.toThrow("não permite renovar");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
