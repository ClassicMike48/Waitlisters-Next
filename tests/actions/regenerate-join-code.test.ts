import { describe, it, expect, vi, beforeEach } from "vitest";
import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { regenerateClassJoinCode } from "@/actions/class";
import {
  getInstructorRoleInClass,
  regenerateJoinCode,
} from "@/lib/db/query/classes";
import { genericErrorMessage } from "@/actions/constants";
import { paths } from "@/lib/paths";

// Factory mocks: the real auth module and db client are never loaded, so no DB is needed
vi.mock("@/lib/auth/auth", () => ({
  auth: { api: { getSession: vi.fn() } },
}));
vi.mock("@/lib/db/query/instructors", () => ({
  getInstructorByUserId: vi.fn(),
}));
vi.mock("@/lib/db/query/classes", () => ({
  createClassForInstructor: vi.fn(),
  getInstructorRoleInClass: vi.fn(),
  regenerateJoinCode: vi.fn(),
}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
// Like the real redirect(), throw so execution stops at the redirect
vi.mock("next/navigation", () => ({
  redirect: vi.fn(() => {
    throw new Error("NEXT_REDIRECT");
  }),
}));

const getSession = vi.mocked(auth.api.getSession);
const getRole = vi.mocked(getInstructorRoleInClass);
const regenerate = vi.mocked(regenerateJoinCode);
const USER_ID = "user-123";
const CLASS_ID = 100;

function submit(classId: string = String(CLASS_ID)) {
  const formData = new FormData();
  formData.set("classId", classId);
  return regenerateClassJoinCode({}, formData);
}

beforeEach(() => {
  vi.clearAllMocks();
  getSession.mockResolvedValue({ user: { id: USER_ID } } as Awaited<
    ReturnType<typeof auth.api.getSession>
  >);
  getRole.mockResolvedValue("main");
  regenerate.mockResolvedValue("NEWC2D");
});

describe("regenerateClassJoinCode", () => {
  it("redirects to login when signed out", async () => {
    getSession.mockResolvedValue(null);

    await expect(submit()).rejects.toThrow("NEXT_REDIRECT");
    expect(redirect).toHaveBeenCalledWith(paths.login());
    expect(regenerate).not.toHaveBeenCalled();
  });

  it("lets the main instructor regenerate the code and refreshes the class page", async () => {
    const result = await submit();

    expect(getRole).toHaveBeenCalledWith(USER_ID, CLASS_ID);
    expect(regenerate).toHaveBeenCalledWith(CLASS_ID);
    expect(revalidatePath).toHaveBeenCalledWith(
      paths.viewClassPageAsInstructor(USER_ID, String(CLASS_ID)),
    );
    expect(result).toEqual({ success: true });
  });

  it.each([
    ["a co-instructor", "co-instructor"],
    ["a TA", "TA"],
    ["not an instructor of the class", undefined],
  ] as const)("refuses a user who is %s", async (_, role) => {
    getRole.mockResolvedValue(role);

    const result = await submit();

    expect(result.success).toBeFalsy();
    expect(result.message).toBeTruthy();
    expect(regenerate).not.toHaveBeenCalled();
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it.each(["", "abc", "-5", "1.5", "0", "2147483648", "3000000000"])(
    "refuses a malformed or out-of-range class id %j",
    async (classId) => {
      const result = await submit(classId);

      expect(result.message).toBeTruthy();
      expect(getRole).not.toHaveBeenCalled();
      expect(regenerate).not.toHaveBeenCalled();
    },
  );

  it("accepts the largest class id Postgres can store", async () => {
    const result = await submit("2147483647");

    expect(getRole).toHaveBeenCalledWith(USER_ID, 2_147_483_647);
    expect(result).toEqual({ success: true });
  });

  it("refuses a request with no class id", async () => {
    const result = await regenerateClassJoinCode({}, new FormData());

    expect(result).toEqual({ message: genericErrorMessage });
    expect(getRole).not.toHaveBeenCalled();
  });

  it("reports a generic error for unexpected failures", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    regenerate.mockRejectedValue(new Error("connection lost"));

    const result = await submit();

    expect(result).toEqual({ message: genericErrorMessage });
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});
