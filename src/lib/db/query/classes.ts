import { and, eq, isNotNull, ne, or, sql } from "drizzle-orm";
import { db } from "..";
import {
  classesTable,
  classStaffTable,
  instructorTable,
  studentsToClasses,
  staffRole,
  Class,
  NewClass,
} from "@/lib/db/schema/users";
import { generateJoinCode, withJoinCodeRetry } from "@/lib/db/util/join-code";

export type StaffRole = (typeof staffRole.enumValues)[number];
// "main" comes from classes.mainInstructorId, co-instructor and TA from class_staff
export type InstructorRole = "main" | StaffRole;
export type InstructorClass = Pick<Class, "id" | "name" | "description"> & {
  instructorRole: InstructorRole;
};
// Class names are only unique per instructor, so students see the main instructor's username to tell classes apart
export type StudentClass = Pick<Class, "id" | "name" | "description"> & {
  mainInstructorUsername: string;
};

/**
 * The pieces of a query that work out an instructor's role in one class: left join `join` onto classesTable,
 * filter with `attached`, and select `role`
 * @param instructorId - instructor (better-auth user) ID to look up
 */
function instructorRoleIn(instructorId: string) {
  return {
    // The instructor's class_staff row for the class, if any
    join: and(
      eq(classStaffTable.classId, classesTable.id),
      eq(classStaffTable.instructorId, instructorId),
    ),
    // The class's main instructor, or one of its staff
    attached: or(
      eq(classesTable.mainInstructorId, instructorId),
      isNotNull(classStaffTable.instructorId),
    ),
    // main if the instructor owns the class, otherwise their staff role. The enum is cast to text, since 'main'
    // isn't one of its values. Only null when the instructor isn't attached, which `attached` filters out
    role: sql<InstructorRole>`case when ${classesTable.mainInstructorId} = ${instructorId} then 'main' else ${classStaffTable.role}::text end`,
  };
}

/**
 * A query to get every class an instructor is attached to, along with their role in it. Written as a union of the
 * classes they own and the classes they staff, rather than with instructorRoleIn, so each half can use an index
 * (classes' (main_instructor_id, lower(name)) index and class_staff's (instructor_id, class_id) primary key) instead
 * of scanning every class
 * @param instructorId - instructor (better-auth user) ID to look up
 * @returns the instructor's classes ordered by name, then ID, or an empty array if they have none
 */
export async function getClassesByInstructorId(
  instructorId: string,
): Promise<InstructorClass[]> {
  const owned = db
    .select({
      id: classesTable.id,
      name: classesTable.name,
      description: classesTable.description,
      instructorRole: sql<InstructorRole>`'main'`,
    })
    .from(classesTable)
    .where(eq(classesTable.mainInstructorId, instructorId));
  // The staff role is cast to text, since 'main' isn't one of the enum's values. A class the instructor owns is
  // excluded even if they also have a class_staff row for it, so it isn't listed twice and "main" wins, as in
  // instructorRoleIn
  const staffed = db
    .select({
      id: classesTable.id,
      name: classesTable.name,
      description: classesTable.description,
      instructorRole: sql<InstructorRole>`${classStaffTable.role}::text`,
    })
    .from(classStaffTable)
    .innerJoin(classesTable, eq(classStaffTable.classId, classesTable.id))
    .where(
      and(
        eq(classStaffTable.instructorId, instructorId),
        ne(classesTable.mainInstructorId, instructorId),
      ),
    );
  // Ordering by ID too keeps same-named classes (owned by different instructors) in a stable order
  return await owned
    .unionAll(staffed)
    .orderBy(classesTable.name, classesTable.id);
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
  const { join, attached, role } = instructorRoleIn(instructorId);
  const [row] = await db
    .select({
      id: classesTable.id,
      name: classesTable.name,
      description: classesTable.description,
      joinCode: classesTable.joinCode,
      instructorRole: role,
    })
    .from(classesTable)
    .leftJoin(classStaffTable, join)
    .where(and(eq(classesTable.id, classId), attached));
  return row;
}

/**
 * A query to get every class a student is enrolled in
 * @param studentId - student (better-auth user) ID to look up
 * @returns the student's classes with their main instructor's username, ordered by name, then username so
 * same-named classes stay in a stable order, or an empty array if they have none
 */
export async function getClassesByStudentId(
  studentId: string,
): Promise<StudentClass[]> {
  return await db
    .select({
      id: classesTable.id,
      name: classesTable.name,
      description: classesTable.description,
      mainInstructorUsername: instructorTable.username,
    })
    .from(studentsToClasses)
    .innerJoin(classesTable, eq(studentsToClasses.classId, classesTable.id))
    .innerJoin(
      instructorTable,
      eq(classesTable.mainInstructorId, instructorTable.userId),
    )
    .where(eq(studentsToClasses.studentId, studentId))
    .orderBy(classesTable.name, instructorTable.username);
}

/**
 * A query to create a class with the given instructor as its main instructor
 * @param instructorId - instructor (better-auth user) ID that owns the new class
 * @param newClass - class info to insert
 * @returns The created class. Throws on a unique violation of classNameUniqueConstraint (the instructor already has
 * a class with that name), in which case nothing is inserted.
 * A join code collision is retried with a freshly generated code, up to maxJoinCodeAttempts times
 */
export async function createClassForInstructor(
  instructorId: string,
  newClass: Pick<NewClass, "name" | "description">,
): Promise<Class> {
  return await withJoinCodeRetry(async () => {
    const [created] = await db
      .insert(classesTable)
      .values({ ...newClass, mainInstructorId: instructorId })
      .returning();
    return created;
  });
}

/**
 * A query to find the class an instructor is main instructor of with a given name, compared case-insensitively
 * like classNameUniqueConstraint
 * @param instructorId - main instructor (better-auth user) ID to look up
 * @param name - class name, in any case
 * @returns the class with its name as saved, or undefined if the instructor has no class with that name
 */
export async function getMainInstructorClassByName(
  instructorId: string,
  name: string,
): Promise<Pick<Class, "id" | "name"> | undefined> {
  const [row] = await db
    .select({ id: classesTable.id, name: classesTable.name })
    .from(classesTable)
    .where(
      and(
        eq(classesTable.mainInstructorId, instructorId),
        eq(sql`lower(${classesTable.name})`, sql`lower(${name})`),
      ),
    );
  return row;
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
  const { join, attached, role } = instructorRoleIn(instructorId);
  const [row] = await db
    .select({ instructorRole: role })
    .from(classesTable)
    .leftJoin(classStaffTable, join)
    .where(and(eq(classesTable.id, classId), attached));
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
 * @returns the class with its main instructor's username, or undefined if the student isn't enrolled in it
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
      mainInstructorUsername: instructorTable.username,
    })
    .from(studentsToClasses)
    .innerJoin(classesTable, eq(studentsToClasses.classId, classesTable.id))
    .innerJoin(
      instructorTable,
      eq(classesTable.mainInstructorId, instructorTable.userId),
    )
    .where(
      and(
        eq(studentsToClasses.studentId, studentId),
        eq(studentsToClasses.classId, classId),
      ),
    );
  return row;
}
