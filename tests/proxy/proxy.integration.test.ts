// Requires .env.local and a running Postgres with migrations applied (see CLAUDE.md)
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { eq, like } from "drizzle-orm";
import { auth } from "@/lib/auth/auth";
import { db } from "@/lib/db";
import { user } from "@/lib/db/schema/auth/auth-schema";
import { proxy } from "@/proxy";
import { makeRequest, expectRedirect, expectPassThrough } from "./helpers";

const EMAIL_PREFIX = "proxy-test-";
const email = `${EMAIL_PREFIX}${Date.now()}@example.com`;
let userId: string | undefined;
let cookie: string;

const run = (path: string, withCookie?: string) =>
  proxy(makeRequest(path, withCookie));

beforeAll(async () => {
  // Sweep users left by earlier runs that were interrupted before afterAll
  await db.delete(user).where(like(user.email, `${EMAIL_PREFIX}%@example.com`));

  const { headers, response } = await auth.api.signUpEmail({
    body: { name: "proxy test", email, password: "Sm0ke!Test#Pass" },
    returnHeaders: true,
  });
  userId = response.user.id;
  // Set-Cookie -> Cookie: keep only the name=value pair of each cookie
  cookie = headers
    .getSetCookie()
    .map((c) => c.split(";")[0])
    .join("; ");
});

afterAll(async () => {
  try {
    // session and account rows cascade-delete with the user
    const deleted = await db
      .delete(user)
      .where(eq(user.email, email))
      .returning({ id: user.id });
    // fail loudly instead of silently leaving the test user behind
    if (userId) expect(deleted).toEqual([{ id: userId }]);
  } finally {
    await db.$client.end();
  }
});

describe("signed in (real session)", () => {
  it.each(["/login", "/register", "/dashboard", "/dashboard/someone-else"])(
    "redirects %s to own dashboard",
    async (path) => {
      expectRedirect(await run(path, cookie), `/dashboard/${userId}`);
    },
  );

  it.each(["", "/x/instructor", "/x/student"])(
    "lets own dashboard%s through",
    async (suffix) => {
      expectPassThrough(await run(`/dashboard/${userId}${suffix}`, cookie));
    },
  );
});

describe("forged cookie", () => {
  it("redirects to /login when the session token is not real", async () => {
    const forged = "better-auth.session_token=forged.value";
    expectRedirect(await run(`/dashboard/${userId}`, forged), "/login");
  });
});

// Must run last: revokes the session the tests above rely on
describe("after sign-out", () => {
  beforeAll(async () => {
    await auth.api.signOut({ headers: new Headers({ cookie }) });
  });

  it("redirects the revoked cookie from own dashboard to /login", async () => {
    expectRedirect(await run(`/dashboard/${userId}`, cookie), "/login");
  });

  it("lets /login through", async () => {
    expectPassThrough(await run("/login", cookie));
  });
});
