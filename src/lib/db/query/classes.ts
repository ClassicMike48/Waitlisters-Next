import { and, eq } from "drizzle-orm";
import { db } from "..";
import {
  classesTable,
  instructorsToClasses,
  studentsToClasses,
  instructorLevel,
  Class,
  NewClass,
} from "@/lib/db/schema/users";
import { generateJoinCode, withJoinCodeRetry } from "@/lib/db/util/join-code";

export type InstructorRole = (typeof instructorLevel.enumValues)[number];
export type InstructorClass = Pick<Class, "id" | "name" | "description"> & {
  instructorRole: InstructorRole;
};
export type StudentClass = Pick<Class, "id" | "name" | "description">;

/**
 * A query to get every class an instructor is attached to, along with their role in it
 * @param instructorId - instructor (better-auth user) ID to look up
 * @returns the instructor's classes ordered by name, or an empty array if they have none
 */
export async function getClassesByInstructorId(
  instructorId: string,
): Promise<InstructorClass[]> {
  return await db
    .select({
      id: classesTable.id,
      name: classesTable.name,
      description: classesTable.description,
      instructorRole: instructorsToClasses.instructorRole,
    })
    .from(instructorsToClasses)
    .innerJoin(classesTable, eq(instructorsToClasses.classId, classesTable.id))
    .where(eq(instructorsToClasses.instructorId, instructorId))
    .orderBy(classesTable.name);
}

export type InstructorClassDetails = Pick<
  Class,
  "id" | "name" | "description" | "joinCode"
> & {
  instructorRole: InstructorRole;
};

/**
 * A query to get one class as seen by one of its instructors
 * @param instructorId - instructor (better-auth user) ID to look up
 * @param classId - class to look up
 * @returns the class with its join code and the instructor's role, or undefined if the instructor isn't attached to
 * the class. Callers must only show joinCode to roles allowed to see it
 */
export async function getClassForInstructor(
  instructorId: string,
  classId: number,
): Promise<InstructorClassDetails | undefined> {
  const [row] = await db
    .select({
      id: classesTable.id,
      name: classesTable.name,
      description: classesTable.description,
      joinCode: classesTable.joinCode,
      instructorRole: instructorsToClasses.instructorRole,
    })
    .from(instructorsToClasses)
    .innerJoin(classesTable, eq(instructorsToClasses.classId, classesTable.id))
    .where(
      and(
        eq(instructorsToClasses.instructorId, instructorId),
        eq(instructorsToClasses.classId, classId),
      ),
    );
  return row;
}

/**
 * A query to get every class a student is enrolled in
 * @param studentId - student (better-auth user) ID to look up
 * @returns the student's classes ordered by name, or an empty array if they have none
 */
export async function getClassesByStudentId(
  studentId: string,
): Promise<StudentClass[]> {
  return await db
    .select({
      id: classesTable.id,
      name: classesTable.name,
      description: classesTable.description,
    })
    .from(studentsToClasses)
    .innerJoin(classesTable, eq(studentsToClasses.classId, classesTable.id))
    .where(eq(studentsToClasses.studentId, studentId))
    .orderBy(classesTable.name);
}

/**
 * A query to create a class and make the given instructor its main instructor
 * @param instructorId - instructor (better-auth user) ID that owns the new class
 * @param newClass - class info to insert
 * @returns The created class. Throws on a unique violation (class name is taken), in which case nothing is inserted.
 * A join code collision is retried with a freshly generated code, up to maxJoinCodeAttempts times
 */
export async function createClassForInstructor(
  instructorId: string,
  newClass: Pick<NewClass, "name" | "description">,
): Promise<Class> {
  // A failed statement aborts the whole transaction, so each retry runs a new one
  return await withJoinCodeRetry(() =>
    db.transaction(async (tx) => {
      const [created] = await tx
        .insert(classesTable)
        .values(newClass)
        .returning();
      await tx.insert(instructorsToClasses).values({
        instructorId,
        classId: created.id,
        instructorRole: "main",
      });
      return created;
    }),
  );
}

/**
 * A query to get an instructor's role in a class
 * @param instructorId - instructor (better-auth user) ID to look up
 * @param classId - class to look up
 * @returns the instructor's role, or undefined if they aren't attached to the class
 */
export async function getInstructorRoleInClass(
  instructorId: string,
  classId: number,
): Promise<InstructorRole | undefined> {
  const [row] = await db
    .select({ instructorRole: instructorsToClasses.instructorRole })
    .from(instructorsToClasses)
    .where(
      and(
        eq(instructorsToClasses.instructorId, instructorId),
        eq(instructorsToClasses.classId, classId),
      ),
    );
  return row?.instructorRole;
}

/**
 * A query to replace a class's join code with a freshly generated one. The old code stops working immediately;
 * enrolled students are unaffected.
 * @param classId - class whose code is replaced
 * @returns the new join code. A collision is retried with another code, up to maxJoinCodeAttempts times
 */
export async function regenerateJoinCode(classId: number): Promise<string> {
  return await withJoinCodeRetry(async () => {
    const [updated] = await db
      .update(classesTable)
      .set({ joinCode: generateJoinCode() })
      .where(eq(classesTable.id, classId))
      .returning({ joinCode: classesTable.joinCode });
    if (!updated) throw new Error(`Class ${classId} does not exist`);
    return updated.joinCode;
  });
}

/**
 * A query to find the class a join code belongs to
 * @param joinCode - normalized (trimmed, uppercased) join code
 * @returns the class's ID, or undefined if no class has that code
 */
export async function getClassByJoinCode(
  joinCode: string,
): Promise<Pick<Class, "id"> | undefined> {
  const [row] = await db
    .select({ id: classesTable.id })
    .from(classesTable)
    .where(eq(classesTable.joinCode, joinCode));
  return row;
}

/**
 * A query to enroll a student in a class
 * @param studentId - student (better-auth user) ID to enroll
 * @param classId - class to enroll in
 * An existing enrollment is left as is, so enrolling twice is not an error
 */
export async function enrollStudent(
  studentId: string,
  classId: number,
): Promise<void> {
  await db
    .insert(studentsToClasses)
    .values({ studentId, classId })
    .onConflictDoNothing();
}

/**
 * A query to get one class a student is enrolled in
 * @param studentId - student (better-auth user) ID to look up
 * @param classId - class to look up
 * @returns the class, or undefined if the student isn't enrolled in it
 */
export async function getClassForStudent(
  studentId: string,
  classId: number,
): Promise<StudentClass | undefined> {
  const [row] = await db
    .select({
      id: classesTable.id,
      name: classesTable.name,
      description: classesTable.description,
    })
    .from(studentsToClasses)
    .innerJoin(classesTable, eq(studentsToClasses.classId, classesTable.id))
    .where(
      and(
        eq(studentsToClasses.studentId, studentId),
        eq(studentsToClasses.classId, classId),
      ),
    );
  return row;
}
