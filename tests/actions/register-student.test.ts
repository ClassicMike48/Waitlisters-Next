import { describe, it, expect, vi, beforeEach } from "vitest";
import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import { registerStudent } from "@/actions/student";
import { createStudent } from "@/lib/db/query/students";
import { genericErrorMessage } from "@/actions/constants";
import { paths } from "@/lib/paths";
import { bioMaxLength, usernameMaxLength } from "@/lib/db/schema/constants";

// Factory mocks: the real auth module and db client are never loaded, so no DB is needed
vi.mock("@/lib/auth/auth", () => ({
  auth: { api: { getSession: vi.fn() } },
}));
vi.mock("@/lib/db/query/students", () => ({ createStudent: vi.fn() }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
// Like the real redirect(), throw so execution stops at the redirect
vi.mock("next/navigation", () => ({
  redirect: vi.fn(() => {
    throw new Error("NEXT_REDIRECT");
  }),
}));

const getSession = vi.mocked(auth.api.getSession);
const insert = vi.mocked(createStudent);
const USER_ID = "user-123";

function register(fields: Record<string, string>) {
  const formData = new FormData();
  for (const [key, value] of Object.entries(fields)) formData.set(key, value);
  return registerStudent({ error: {} }, formData);
}

function uniqueViolation(constraint_name: string) {
  return new Error("Failed query", {
    cause: { code: "23505", constraint_name },
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  getSession.mockResolvedValue({ user: { id: USER_ID } } as Awaited<
    ReturnType<typeof auth.api.getSession>
  >);
});

describe("registerStudent", () => {
  it("redirects to login when signed out", async () => {
    getSession.mockResolvedValue(null);

    await expect(register({ username: "stu", bio: "" })).rejects.toThrow(
      "NEXT_REDIRECT",
    );
    expect(redirect).toHaveBeenCalledWith(paths.login());
    expect(insert).not.toHaveBeenCalled();
  });

  it.each([
    ["username is blank", { username: "   ", bio: "" }, "username"],
    [
      "username is too long",
      { username: "a".repeat(usernameMaxLength + 1), bio: "" },
      "username",
    ],
    [
      "bio is too long",
      { username: "stu", bio: "a".repeat(bioMaxLength + 1) },
      "bio",
    ],
  ] as const)("rejects when %s", async (_, fields, field) => {
    const result = await register(fields);

    expect(result.values).toEqual(fields);
    expect(result.error[field]).toBeTruthy();
    expect(insert).not.toHaveBeenCalled();
  });

  it("creates the student for the session user and redirects to the dashboard", async () => {
    await expect(
      register({ username: " stu ", bio: "", userId: "someone-else" }),
    ).rejects.toThrow("NEXT_REDIRECT");

    expect(insert).toHaveBeenCalledWith({
      userId: USER_ID,
      username: "stu",
      bio: null,
    });
    expect(redirect).toHaveBeenCalledWith(paths.userDashboard(USER_ID));
  });

  it("saves a trimmed bio when one is provided", async () => {
    await expect(register({ username: "stu", bio: "  hi  " })).rejects.toThrow(
      "NEXT_REDIRECT",
    );

    expect(insert).toHaveBeenCalledWith({
      userId: USER_ID,
      username: "stu",
      bio: "hi",
    });
  });

  it("reports a taken username", async () => {
    insert.mockRejectedValue(uniqueViolation("students_username_unique"));

    const result = await register({ username: "stu", bio: "hi" });

    expect(result.error.username).toBe("That username is already taken");
    expect(redirect).not.toHaveBeenCalled();
  });

  it("reports an existing student registration", async () => {
    insert.mockRejectedValue(uniqueViolation("students_pkey"));

    const result = await register({ username: "stu", bio: "hi" });

    expect(result.message).toBe("You are already registered as a student");
    expect(redirect).not.toHaveBeenCalled();
  });

});
