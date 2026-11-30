import { describe, it, expect, vi, beforeEach } from "vitest";
import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import { joinClass } from "@/actions/enrollment";
import { getStudentByUserId } from "@/lib/db/query/students";
import {
  enrollStudent,
  getClassByJoinCode,
  getInstructorRoleInClass,
} from "@/lib/db/query/classes";
import { genericErrorMessage } from "@/actions/constants";
import { paths } from "@/lib/paths";

// Factory mocks: the real auth module and db client are never loaded, so no DB is needed
vi.mock("@/lib/auth/auth", () => ({
  auth: { api: { getSession: vi.fn() } },
}));
vi.mock("@/lib/db/query/students", () => ({ getStudentByUserId: vi.fn() }));
vi.mock("@/lib/db/query/classes", () => ({
  enrollStudent: vi.fn(),
  getClassByJoinCode: vi.fn(),
  getInstructorRoleInClass: vi.fn(),
}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
// Like the real redirect(), throw so execution stops at the redirect
vi.mock("next/navigation", () => ({
  redirect: vi.fn(() => {
    throw new Error("NEXT_REDIRECT");
  }),
}));

const getSession = vi.mocked(auth.api.getSession);
const getStudent = vi.mocked(getStudentByUserId);
const lookup = vi.mocked(getClassByJoinCode);
const getRole = vi.mocked(getInstructorRoleInClass);
const enroll = vi.mocked(enrollStudent);
const USER_ID = "user-123";
const CLASS_ID = 100;
const CODE = "ABC234";

function submit(fields: Record<string, string>) {
  const formData = new FormData();
  for (const [key, value] of Object.entries(fields)) formData.set(key, value);
  return joinClass({ error: {} }, formData);
}

beforeEach(() => {
  vi.clearAllMocks();
  getSession.mockResolvedValue({ user: { id: USER_ID } } as Awaited<
    ReturnType<typeof auth.api.getSession>
  >);
  getStudent.mockResolvedValue({ userId: USER_ID } as Awaited<
    ReturnType<typeof getStudentByUserId>
  >);
  lookup.mockResolvedValue({ id: CLASS_ID });
  getRole.mockResolvedValue(undefined);
  enroll.mockResolvedValue(undefined);
});

describe("joinClass", () => {
  it("redirects to login when signed out", async () => {
    getSession.mockResolvedValue(null);

    await expect(submit({ joinCode: CODE })).rejects.toThrow("NEXT_REDIRECT");
    expect(redirect).toHaveBeenCalledWith(paths.login());
    expect(lookup).not.toHaveBeenCalled();
    expect(enroll).not.toHaveBeenCalled();
  });

  it("enrolls the session user and redirects to the class's student page", async () => {
    await expect(
      submit({ joinCode: CODE, userId: "someone-else" }),
    ).rejects.toThrow("NEXT_REDIRECT");

    expect(lookup).toHaveBeenCalledWith(CODE);
    expect(enroll).toHaveBeenCalledWith(USER_ID, CLASS_ID);
    expect(redirect).toHaveBeenCalledWith(
      paths.viewClassPageAsStudent(USER_ID, String(CLASS_ID)),
    );
  });

  it("accepts a lowercase code with surrounding whitespace", async () => {
    await expect(submit({ joinCode: "  abc234 " })).rejects.toThrow(
      "NEXT_REDIRECT",
    );

    expect(lookup).toHaveBeenCalledWith(CODE);
    expect(enroll).toHaveBeenCalledWith(USER_ID, CLASS_ID);
  });

  it.each([
    ["blank", "   "],
    ["too short", "ABC23"],
    ["too long", "ABC2345"],
    ["using a look-alike character", "ABC0O1"],
  ])("rejects a code that is %s without looking it up", async (_, joinCode) => {
    const result = await submit({ joinCode });

    expect(result.error.joinCode).toBeTruthy();
    expect(result.values).toEqual({ joinCode });
    expect(lookup).not.toHaveBeenCalled();
    expect(enroll).not.toHaveBeenCalled();
  });

  it("refuses users who aren't registered students", async () => {
    getStudent.mockResolvedValue(undefined);

    const result = await submit({ joinCode: CODE });

    expect(result.message).toBe(
      "You must be registered as a student to join a class",
    );
    expect(lookup).not.toHaveBeenCalled();
    expect(enroll).not.toHaveBeenCalled();
  });

  it("reports an unknown code", async () => {
    lookup.mockResolvedValue(undefined);

    const result = await submit({ joinCode: CODE });

    expect(result.message).toBe("No class found with that code");
    expect(result.values).toEqual({ joinCode: CODE });
    expect(enroll).not.toHaveBeenCalled();
    expect(redirect).not.toHaveBeenCalled();
  });

  it.each(["main", "co-instructor", "TA"] as const)(
    "refuses a user who is a %s of the class",
    async (role) => {
      getRole.mockResolvedValue(role);

      const result = await submit({ joinCode: CODE });

      expect(getRole).toHaveBeenCalledWith(USER_ID, CLASS_ID);
      expect(result.message).toBe("You're already an instructor of this class");
      expect(enroll).not.toHaveBeenCalled();
      expect(redirect).not.toHaveBeenCalled();
    },
  );

  it("treats re-entering the code of an enrolled class as success", async () => {
    // enrollStudent ignores an existing enrollment rather than throwing
    enroll.mockResolvedValue(undefined);

    await expect(submit({ joinCode: CODE })).rejects.toThrow("NEXT_REDIRECT");
    await expect(submit({ joinCode: CODE })).rejects.toThrow("NEXT_REDIRECT");

    expect(enroll).toHaveBeenCalledTimes(2);
    expect(redirect).toHaveBeenLastCalledWith(
      paths.viewClassPageAsStudent(USER_ID, String(CLASS_ID)),
    );
  });

  it("reports a generic error for unexpected failures", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    enroll.mockRejectedValue(new Error("connection lost"));

    const result = await submit({ joinCode: CODE });

    expect(result.message).toBe(genericErrorMessage);
    expect(redirect).not.toHaveBeenCalled();
  });
});
