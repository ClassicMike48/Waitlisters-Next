import { eq } from "drizzle-orm";
import { db } from "..";
import {
  instructorTable,
  Instructor,
  NewInstructor,
} from "@/lib/db/schema/users";

/**
 * A query to get the instructor profile belonging to a user
 * @param userId - better-auth user ID to look up
 * @returns matching instructor or undefined if the user isn't registered as an instructor
 */
export async function getInstructorByUserId(
  userId: string,
): Promise<Instructor | undefined> {
  const [instructor] = await db
    .select()
    .from(instructorTable)
    .where(eq(instructorTable.userId, userId));
  return instructor;
}

/**
 * A query to register a user as an instructor
 * @param newInstructor - instructor data, keyed to an existing user ID
 * @returns The created instructor. Throws on a unique violation (user is already an instructor, or username is taken)
 */
export async function createInstructor(
  newInstructor: NewInstructor,
): Promise<Instructor> {
  const [instructor] = await db
    .insert(instructorTable)
    .values(newInstructor)
    .returning();
  return instructor;
}
