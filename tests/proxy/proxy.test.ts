import { describe, it, expect, vi, beforeEach } from "vitest";
import { auth } from "@/lib/auth/auth";
import { proxy, config } from "@/proxy";
import { makeRequest, expectRedirect, expectPassThrough } from "./helpers";

// Factory mock: the real auth module (and env.ts / the db client) is never loaded, so no DB is needed
vi.mock("@/lib/auth/auth", () => ({
  auth: { api: { getSession: vi.fn() } },
}));

const getSession = vi.mocked(auth.api.getSession);
const USER_ID = "user-123";
const fakeSession = { user: { id: USER_ID } } as Awaited<
  ReturnType<typeof auth.api.getSession>
>;

function run(
  path: string,
  session: typeof fakeSession | null,
  cookie?: string,
) {
  getSession.mockResolvedValue(session);
  return proxy(makeRequest(path, cookie));
}

beforeEach(() => {
  getSession.mockReset();
});

describe("matcher", () => {
  it("only guards dashboard and auth pages", () => {
    // `/`, `/api/*` (including better-auth's handler) and static assets are deliberately absent
    expect(config.matcher).toEqual([
      "/dashboard",
      "/dashboard/:path*",
      "/login",
      "/register",
    ]);
  });
});

describe("signed out", () => {
  it.each([
    "/dashboard",
    "/dashboard/abc",
    "/dashboard/abc/x/instructor",
    "/dashboard/abc/x/student",
  ])("redirects %s to /login", async (path) => {
    expectRedirect(await run(path, null), "/login");
  });

  it.each(["/login", "/register"])("lets %s through", async (path) => {
    expectPassThrough(await run(path, null));
  });
});

describe("signed in", () => {
  it.each(["/login", "/register", "/dashboard"])(
    "redirects %s to own dashboard",
    async (path) => {
      expectRedirect(await run(path, fakeSession), `/dashboard/${USER_ID}`);
    },
  );

  it.each([
    "/dashboard/someone-else",
    "/dashboard/someone-else/x/instructor",
    "/dashboard/someone-else/x/student",
  ])("redirects another user's %s to own dashboard", async (path) => {
    expectRedirect(await run(path, fakeSession), `/dashboard/${USER_ID}`);
  });

  it.each([
    `/dashboard/${USER_ID}`,
    `/dashboard/${USER_ID}/x/instructor`,
    `/dashboard/${USER_ID}/x/student`,
  ])("lets own %s through", async (path) => {
    expectPassThrough(await run(path, fakeSession));
  });
});

describe("session lookup", () => {
  it("forwards the request's cookies to getSession", async () => {
    const cookie = "better-auth.session_token=abc.def";
    await run("/dashboard/abc", null, cookie);

    expect(getSession).toHaveBeenCalledOnce();
    const headers = new Headers(getSession.mock.calls[0][0]?.headers);
    expect(headers.get("cookie")).toBe(cookie);
  });
});
