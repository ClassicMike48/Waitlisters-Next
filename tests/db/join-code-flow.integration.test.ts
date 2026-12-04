// Requires .env.local and a running Postgres with migrations applied (see db:new in tests/CLAUDE.md)
import {
  describe,
  it,
  expect,
  vi,
  beforeAll,
  afterAll,
  afterEach,
} from "vitest";
import { and, eq, inArray, like } from "drizzle-orm";
import { db } from "@/lib/db";
import { user } from "@/lib/auth/auth-schema";
import {
  classesTable,
  instructorTable,
  instructorsToClasses,
  studentsTable,
  studentsToClasses,
} from "@/lib/db/schema/users";
import {
  createClassForInstructor,
  enrollStudent,
  getClassByJoinCode,
  getClassForInstructor,
  getClassForStudent,
  getInstructorRoleInClass,
  regenerateJoinCode,
} from "@/lib/db/query/classes";
import { generateJoinCode, maxJoinCodeAttempts } from "@/lib/db/util/join-code";
import { getUniqueViolation } from "@/lib/db/util/util";

// Only the code generator is wrapped, so one test can force a collision. It still generates real codes by default
vi.mock("@/lib/db/util/join-code", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/lib/db/util/join-code")>();
  return { ...actual, generateJoinCode: vi.fn(actual.generateJoinCode) };
});
// The schema's joinCode $defaultFn is this spy too, so class creation also consumes queued return values
const generate = vi.mocked(generateJoinCode);

const EMAIL_PREFIX = "join-code-test-";
const CLASS_PREFIX = "join-code-test ";
const runId = Date.now().toString(36);

const ids = {
  instructor: `${EMAIL_PREFIX}instructor-${runId}`,
  otherInstructor: `${EMAIL_PREFIX}other-instructor-${runId}`,
  student: `${EMAIL_PREFIX}student-${runId}`,
  otherStudent: `${EMAIL_PREFIX}other-student-${runId}`,
};
let classNumber = 0;

// Each test gets its own class, so no test depends on another's changes
function newClass() {
  classNumber++;
  return createClassForInstructor(ids.instructor, {
    name: `${CLASS_PREFIX}${runId} ${classNumber}`,
    description: null,
  });
}

async function sweep() {
  // Only classes owned by test instructors are deleted. This runs before the user delete, which would cascade away
  // the instructors_classes rows that identify them
  const testClassIds = db
    .select({ id: instructorsToClasses.classId })
    .from(instructorsToClasses)
    .where(like(instructorsToClasses.instructorId, `${EMAIL_PREFIX}%`));
  await db.delete(classesTable).where(inArray(classesTable.id, testClassIds));
  // Deleting the users cascades to their instructor/student profiles and enrollments
  await db.delete(user).where(like(user.email, `${EMAIL_PREFIX}%@example.com`));
}

beforeAll(async () => {
  // Sweep rows left by earlier runs that were interrupted before afterAll
  await sweep();

  await db.insert(user).values(
    Object.values(ids).map((id) => ({
      id,
      name: id,
      email: `${id}@example.com`,
    })),
  );
  await db.insert(instructorTable).values([
    { userId: ids.instructor, username: ids.instructor },
    { userId: ids.otherInstructor, username: ids.otherInstructor },
  ]);
  await db.insert(studentsTable).values([
    { userId: ids.student, username: ids.student },
    { userId: ids.otherStudent, username: ids.otherStudent },
  ]);
});

afterAll(async () => {
  try {
    await sweep();
  } finally {
    await db.$client.end();
  }
});

// Drops queued return values so they can't leak into the next test. Resets to the real generator
afterEach(() => {
  generate.mockReset();
});

describe("createClassForInstructor", () => {
  it("makes the creator the class's main instructor", async () => {
    const created = await newClass();

    expect(await getInstructorRoleInClass(ids.instructor, created.id)).toBe(
      "main",
    );
  });

  it("retries in a new transaction when the generated code is already taken", async () => {
    const existing = await newClass();
    generate.mockClear();
    generate.mockReturnValueOnce(existing.joinCode);

    const created = await newClass();

    expect(generate).toHaveBeenCalledTimes(2);
    expect(created.joinCode).not.toBe(existing.joinCode);
    expect(await getClassByJoinCode(created.joinCode)).toEqual({
      id: created.id,
    });
    expect(await getInstructorRoleInClass(ids.instructor, created.id)).toBe(
      "main",
    );
  });

  it("gives up after repeated collisions and leaves nothing behind", async () => {
    const existing = await newClass();
    generate.mockClear();
    generate.mockReturnValue(existing.joinCode);
    const name = `${CLASS_PREFIX}${runId} never created`;

    const err = await createClassForInstructor(ids.instructor, {
      name,
      description: null,
    }).catch((e: unknown) => e);

    expect(getUniqueViolation(err)?.constraint).toBe("classes_joinCode_unique");
    expect(generate).toHaveBeenCalledTimes(maxJoinCodeAttempts);
    expect(
      await db.select().from(classesTable).where(eq(classesTable.name, name)),
    ).toEqual([]);
  });

  it("rethrows a taken class name without retrying", async () => {
    const existing = await newClass();
    generate.mockClear();

    const err = await createClassForInstructor(ids.otherInstructor, {
      name: existing.name,
      description: null,
    }).catch((e: unknown) => e);

    expect(getUniqueViolation(err)?.constraint).toBe("classes_name_unique");
    expect(generate).toHaveBeenCalledTimes(1);
    // The existing class keeps its only instructor
    expect(
      await getInstructorRoleInClass(ids.otherInstructor, existing.id),
    ).toBeUndefined();
  });
});

describe("enrollStudent", () => {
  it("leaves exactly one enrollment when a student enrolls twice", async () => {
    const created = await newClass();

    await enrollStudent(ids.student, created.id);
    await enrollStudent(ids.student, created.id);

    const rows = await db
      .select()
      .from(studentsToClasses)
      .where(
        and(
          eq(studentsToClasses.studentId, ids.student),
          eq(studentsToClasses.classId, created.id),
        ),
      );
    expect(rows).toHaveLength(1);
  });
});

describe("regenerateJoinCode", () => {
  it("stops the old code from finding the class and makes the new one find it", async () => {
    const created = await newClass();

    const newCode = await regenerateJoinCode(created.id);

    expect(newCode).not.toBe(created.joinCode);
    expect(await getClassByJoinCode(created.joinCode)).toBeUndefined();
    expect(await getClassByJoinCode(newCode)).toEqual({ id: created.id });
  });

  it("keeps existing enrollments when the code changes", async () => {
    const created = await newClass();
    await enrollStudent(ids.student, created.id);

    await regenerateJoinCode(created.id);

    expect(await getClassForStudent(ids.student, created.id)).toEqual(
      expect.objectContaining({ id: created.id }),
    );
  });

  it("retries with a new code when the generated one is already taken", async () => {
    const created = await newClass();
    const other = await newClass();
    generate.mockClear();
    generate.mockReturnValueOnce(other.joinCode);

    const newCode = await regenerateJoinCode(created.id);

    expect(generate).toHaveBeenCalledTimes(2);
    expect(newCode).not.toBe(other.joinCode);
    expect(await getClassByJoinCode(newCode)).toEqual({ id: created.id });
    // The class that already had the code keeps it
    expect(await getClassByJoinCode(other.joinCode)).toEqual({ id: other.id });
  });

  it("throws for a class that doesn't exist", async () => {
    await expect(regenerateJoinCode(-1)).rejects.toThrow("does not exist");
  });
});

describe("class access checks", () => {
  it("getClassForInstructor returns the class only to its instructors", async () => {
    const created = await newClass();
    await enrollStudent(ids.student, created.id);

    expect(await getClassForInstructor(ids.instructor, created.id)).toEqual({
      id: created.id,
      name: created.name,
      description: created.description,
      joinCode: created.joinCode,
      instructorRole: "main",
    });
    expect(
      await getClassForInstructor(ids.otherInstructor, created.id),
    ).toBeUndefined();
    // An enrolled student isn't an instructor of the class
    expect(
      await getClassForInstructor(ids.student, created.id),
    ).toBeUndefined();
  });

  it("getClassForStudent returns the class only to enrolled students", async () => {
    const created = await newClass();
    await enrollStudent(ids.student, created.id);

    expect(await getClassForStudent(ids.student, created.id)).toEqual({
      id: created.id,
      name: created.name,
      description: created.description,
    });
    expect(
      await getClassForStudent(ids.otherStudent, created.id),
    ).toBeUndefined();
    // The class's own instructor isn't enrolled as a student
    expect(
      await getClassForStudent(ids.instructor, created.id),
    ).toBeUndefined();
  });
});
