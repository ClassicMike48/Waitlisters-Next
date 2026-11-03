import { eq } from "drizzle-orm";
import { db } from "..";
import {
  classesTable,
  instructorsToClasses,
  studentsToClasses,
  instructorLevel,
  Class,
  NewClass,
} from "@/lib/db/schema/users";
import { getUniqueViolation } from "@/lib/db/util/util";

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

const maxJoinCodeAttempts = 5;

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
  for (let attempt = 1; ; attempt++) {
    try {
      // A failed statement aborts the whole transaction, so each retry runs a new one
      return await db.transaction(async (tx) => {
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
      });
    } catch (err) {
      const joinCodeTaken =
        getUniqueViolation(err)?.constraint === "classes_joinCode_unique";
      if (!joinCodeTaken || attempt >= maxJoinCodeAttempts) throw err;
    }
  }
}
