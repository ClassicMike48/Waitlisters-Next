import { db } from "..";
import { NewUser, usersTable, User } from "../schema/users";

/**
 * A query to add a new waitlist user to the database
 * @param newUser - Register form data for the new user
 * @returns Database user that has been created or undefined if a conflict occurs during insertion
 */
export async function createUser(newUser: NewUser) {
  const [addedUser] = await db
    .insert(usersTable)
    .values(newUser)
    .onConflictDoNothing()
    .returning();
  return addedUser;
}

/**
 * A query to sample users from the database
 * @param maxSize - (optional) sets the max size of users to return from the query 
 * @returns An array of waitlist Users, with a potential ceiling of maxSize
 */
export async function getUsers(maxSize?: number): Promise<User[]> {
  if (maxSize) {
    return await db.select().from(usersTable).limit(maxSize);
  }
  return await db.select().from(usersTable);
}
