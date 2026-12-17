import { describe, it, expect, vi, beforeEach } from "vitest";
import { uniqueViolation } from "../db/helpers";
import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import { createClass } from "@/actions/class";
import { getInstructorByUserId } from "@/lib/db/query/instructors";
import {
  createClassForInstructor,
  getMainInstructorClassByName,
} from "@/lib/db/query/classes";
import { genericErrorMessage } from "@/actions/constants";
import { paths } from "@/lib/paths";
import {
  classDescriptionMaxLength,
  classNameMaxLength,
  classNameUniqueConstraint,
} from "@/lib/db/schema/constants";

// Factory mocks: the real auth module and db client are never loaded, so no DB is needed
vi.mock("@/lib/auth/auth", () => ({
  auth: { api: { getSession: vi.fn() } },
}));
vi.mock("@/lib/db/query/instructors", () => ({
  getInstructorByUserId: vi.fn(),
}));
vi.mock("@/lib/db/query/classes", () => ({
  createClassForInstructor: vi.fn(),
  getMainInstructorClassByName: vi.fn(),
}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
// Like the real redirect(), throw so execution stops at the redirect
vi.mock("next/navigation", () => ({
  redirect: vi.fn(() => {
    throw new Error("NEXT_REDIRECT");
  }),
}));

const getSession = vi.mocked(auth.api.getSession);
const getInstructor = vi.mocked(getInstructorByUserId);
const insert = vi.mocked(createClassForInstructor);
const findByName = vi.mocked(getMainInstructorClassByName);
const USER_ID = "user-123";
const CLASS_ID = 100;

function submit(fields: Record<string, string>) {
  const formData = new FormData();
  for (const [key, value] of Object.entries(fields)) formData.set(key, value);
  return createClass({ error: {} }, formData);
}

beforeEach(() => {
  vi.clearAllMocks();
  getSession.mockResolvedValue({ user: { id: USER_ID } } as Awaited<
    ReturnType<typeof auth.api.getSession>
  >);
  getInstructor.mockResolvedValue({ userId: USER_ID } as Awaited<
    ReturnType<typeof getInstructorByUserId>
  >);
  insert.mockResolvedValue({ id: CLASS_ID } as Awaited<
    ReturnType<typeof createClassForInstructor>
  >);
});

describe("createClass", () => {
  it("redirects to login when signed out", async () => {
    getSession.mockResolvedValue(null);

    await expect(submit({ name: "CS 101", description: "" })).rejects.toThrow(
      "NEXT_REDIRECT",
    );
    expect(redirect).toHaveBeenCalledWith(paths.login());
    expect(insert).not.toHaveBeenCalled();
  });

  it("rejects users who aren't registered instructors", async () => {
    getInstructor.mockResolvedValue(undefined);

    const result = await submit({ name: "CS 101", description: "" });

    expect(result.message).toBeTruthy();
    expect(insert).not.toHaveBeenCalled();
  });

  it.each([
    ["name is blank", { name: "   ", description: "" }, "name"],
    [
      "name is too long",
      { name: "a".repeat(classNameMaxLength + 1), description: "" },
      "name",
    ],
    [
      "description is too long",
      {
        name: "CS 101",
        description: "a".repeat(classDescriptionMaxLength + 1),
      },
      "description",
    ],
  ] as const)("rejects when %s", async (_, fields, field) => {
    const result = await submit(fields);

    expect(result.values).toEqual(fields);
    expect(result.error[field]).toBeTruthy();
    expect(insert).not.toHaveBeenCalled();
  });

  it("creates the class for the session user and redirects to its instructor page", async () => {
    await expect(
      submit({ name: " CS 101 ", description: "", userId: "someone-else" }),
    ).rejects.toThrow("NEXT_REDIRECT");

    expect(insert).toHaveBeenCalledWith(USER_ID, {
      name: "CS 101",
      description: null,
    });
    expect(redirect).toHaveBeenCalledWith(
      paths.viewClassPageAsInstructor(USER_ID, String(CLASS_ID)),
    );
  });

  it("reports a name the instructor already uses, as it was saved", async () => {
    insert.mockRejectedValue(uniqueViolation(classNameUniqueConstraint));
    findByName.mockResolvedValue({ id: CLASS_ID, name: "Math 101" });

    const result = await submit({ name: " math 101 ", description: "" });

    expect(findByName).toHaveBeenCalledWith(USER_ID, "math 101");
    expect(result.error.name).toBe(
      'You already have a class named "Math 101". Add a term or section to tell them apart.',
    );
    expect(redirect).not.toHaveBeenCalled();
  });

  it("reports a generic error for unexpected failures", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    insert.mockRejectedValue(new Error("connection lost"));

    const result = await submit({ name: "CS 101", description: "" });

    expect(result.message).toBe(genericErrorMessage);
    expect(redirect).not.toHaveBeenCalled();
  });
});
