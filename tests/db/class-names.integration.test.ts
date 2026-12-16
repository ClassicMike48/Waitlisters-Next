// Requires .env.local and a running Postgres with migrations applied (see db:new in tests/CLAUDE.md)
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { eq, like } from "drizzle-orm";
import { db } from "@/lib/db";
import { user } from "@/lib/auth/auth-schema";
import {
  classesTable,
  classStaffTable,
  instructorTable,
} from "@/lib/db/schema/users";
import {
  createClassForInstructor,
  getClassesByInstructorId,
  getClassForInstructor,
  getInstructorRoleInClass,
  getMainInstructorClassByName,
} from "@/lib/db/query/classes";
import { getUniqueViolation } from "@/lib/db/util/util";
import { classNameUniqueConstraint } from "@/lib/db/schema/constants";

const EMAIL_PREFIX = "class-names-test-";
const runId = Date.now().toString(36);

const ids = {
  instructor: `${EMAIL_PREFIX}instructor-${runId}`,
  otherInstructor: `${EMAIL_PREFIX}other-instructor-${runId}`,
  thirdInstructor: `${EMAIL_PREFIX}third-instructor-${runId}`,
};
let classNumber = 0;

// Every test uses its own names, so no test collides with another's classes
function uniqueName(name: string) {
  classNumber++;
  return `${EMAIL_PREFIX}${runId} ${classNumber} ${name}`;
}

function create(instructorId: string, name: string) {
  return createClassForInstructor(instructorId, { name, description: null });
}

async function createInstructor(id: string) {
  await db.insert(user).values({ id, name: id, email: `${id}@example.com` });
  await db.insert(instructorTable).values({ userId: id, username: id });
}

async function sweep() {
  // Deleting the users cascades to their instructor profiles, the classes they own, and class_staff rows
  await db.delete(user).where(like(user.email, `${EMAIL_PREFIX}%@example.com`));
}

beforeAll(async () => {
  // Sweep rows left by earlier runs that were interrupted before afterAll
  await sweep();
  for (const id of Object.values(ids)) await createInstructor(id);
});

afterAll(async () => {
  try {
    await sweep();
  } finally {
    await db.$client.end();
  }
});

describe("class name uniqueness", () => {
  it("stops an instructor from owning two classes whose names differ only in case", async () => {
    const name = uniqueName("Math 101");
    const existing = await create(ids.instructor, name);

    const err = await create(ids.instructor, name.toLowerCase()).catch(
      (e: unknown) => e,
    );

    expect(getUniqueViolation(err)?.constraint).toBe(classNameUniqueConstraint);
    // The lookup the createClass action uses to report the conflict finds the saved name
    expect(
      await getMainInstructorClassByName(ids.instructor, name.toUpperCase()),
    ).toEqual({ id: existing.id, name });
  });

  it("lets two instructors each own a class with the same name", async () => {
    const name = uniqueName("Math 101");

    const first = await create(ids.instructor, name);
    const second = await create(ids.otherInstructor, name);

    expect(first.id).not.toBe(second.id);
    expect(second.mainInstructorId).toBe(ids.otherInstructor);
  });

  it("lets a TA on another instructor's class own a class with the same name", async () => {
    const name = uniqueName("Math 101");
    const taught = await create(ids.instructor, name);
    await db.insert(classStaffTable).values({
      instructorId: ids.otherInstructor,
      classId: taught.id,
      role: "TA",
    });

    const own = await create(ids.otherInstructor, name);

    expect(await getInstructorRoleInClass(ids.otherInstructor, own.id)).toBe(
      "main",
    );
    expect(await getInstructorRoleInClass(ids.otherInstructor, taught.id)).toBe(
      "TA",
    );
  });
});

describe("instructor roles", () => {
  it("works out main from mainInstructorId and co-instructor/TA from class_staff", async () => {
    const created = await create(ids.instructor, uniqueName("Roles"));
    await db.insert(classStaffTable).values([
      {
        instructorId: ids.otherInstructor,
        classId: created.id,
        role: "co-instructor",
      },
      { instructorId: ids.thirdInstructor, classId: created.id, role: "TA" },
    ]);

    expect(await getInstructorRoleInClass(ids.instructor, created.id)).toBe(
      "main",
    );
    expect(
      await getInstructorRoleInClass(ids.otherInstructor, created.id),
    ).toBe("co-instructor");
    expect(
      await getInstructorRoleInClass(ids.thirdInstructor, created.id),
    ).toBe("TA");

    expect(
      (await getClassForInstructor(ids.thirdInstructor, created.id))
        ?.instructorRole,
    ).toBe("TA");
    expect(
      (await getClassesByInstructorId(ids.otherInstructor)).find(
        (c) => c.id === created.id,
      )?.instructorRole,
    ).toBe("co-instructor");
  });

  it("gives no role to an instructor who isn't attached to the class", async () => {
    const created = await create(ids.instructor, uniqueName("Unattached"));

    expect(
      await getInstructorRoleInClass(ids.thirdInstructor, created.id),
    ).toBeUndefined();
    expect(
      await getClassForInstructor(ids.thirdInstructor, created.id),
    ).toBeUndefined();
    expect(
      (await getClassesByInstructorId(ids.thirdInstructor)).map((c) => c.id),
    ).not.toContain(created.id);
  });
});

describe("deleting an instructor", () => {
  it("deletes the classes they're main instructor of", async () => {
    const ownerId = `${EMAIL_PREFIX}owner-${runId}`;
    await createInstructor(ownerId);
    const owned = await create(ownerId, uniqueName("Owned"));

    await db.delete(instructorTable).where(eq(instructorTable.userId, ownerId));

    expect(
      await db.select().from(classesTable).where(eq(classesTable.id, owned.id)),
    ).toEqual([]);
  });
});
