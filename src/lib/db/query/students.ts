import { eq } from "drizzle-orm";
import { db } from "..";
import { studentsTable, Student, NewStudent } from "@/lib/db/schema/users";

/**
 * A query to get the student profile belonging to a user
 * @param userId - better-auth user ID to look up
 * @returns matching student or undefined if the user isn't registered as a student
 */
export async function getStudentByUserId(
  userId: string,
): Promise<Student | undefined> {
  const [student] = await db
    .select()
    .from(studentsTable)
    .where(eq(studentsTable.userId, userId));
  return student;
}

/**
 * A query to register a user as a student
 * @param newStudent - student data, keyed to an existing user ID
 * @returns The created student. Throws on a unique violation (user is already a student, or username is taken)
 */
export async function createStudent(newStudent: NewStudent): Promise<Student> {
  const [student] = await db
    .insert(studentsTable)
    .values(newStudent)
    .returning();
  return student;
}
