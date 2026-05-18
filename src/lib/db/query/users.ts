/* 
This file is being deprecated after adding Better Auth as the library provides its own user table which 
is functionally distinct from the original concept of the user table.  

This file hasn't been fully removed since some of the corresponding functions may still be reutilized at a later date 
after adapting to the new library
*/


// import { eq } from "drizzle-orm";
// import { db } from "..";


// // Additional types for queries
// export type UpdateUser = Partial<Omit<User, "id">>;
// export type UserResponse = Omit<User, "hashedPassword">;
// /**
//  * A query to add a new waitlist user to the database
//  * @param newUser - Register form data for the new user
//  * @returns User ID that has been created or undefined if a conflict occurs during insertion
//  */
// export async function createUser(newUser: NewUser) {
//   const [user] = await db
//     .insert(usersTable)
//     .values(newUser)
//     .onConflictDoNothing()
//     .returning({ userId: usersTable.id });
//   return user ? user.userId : undefined;
// }

// /**
//  * A query to sample users from the database
//  * @param maxSize - (optional) sets the max size of users to return from the query
//  * @returns An array of waitlist Users, with a potential ceiling of maxSize
//  */
// export async function getUsers(maxSize?: number): Promise<UserResponse[]> {
//   if (maxSize) {
//     return await db.select().from(usersTable).limit(maxSize);
//   }
//   return await db.select().from(usersTable);
// }

// /**
//  * A query to get a user from the database by providing a userId
//  * @param userId - user to retrieve from the database
//  * @returns matching user object or undefined if there is no user with the given user ID in the database
//  */
// export async function getUserById(userId: number): Promise<UserResponse | undefined> {
//   const [user] = await db
//     .select()
//     .from(usersTable)
//     .where(eq(usersTable.id, userId));
//   return user;
// }

// /**
//  * A query to get a user from the database by providing a email
//  * @param email - email of user to retrieve from the database
//  * @returns matching user object or undefined if there is no user with the given email in the database
//  */
// export async function getUserByEmail(email: string): Promise<UserResponse | undefined> {
//   const [user] = await db
//     .select()
//     .from(usersTable)
//     .where(eq(usersTable.email, email));
//   return user;
// }


// /**
//  * A query to update user information in the database
//  * @param userId - user ID of user to update
//  * @param newUserData - A partial User object with info to be updated in the database. Any undefined fields will be ignored.
//  * @returns The updated user object or undefined if user not found
//  */
// export async function updateUser(userId: number, newUserData: UpdateUser) {
//   const [updatedUser] = await db
//     .update(usersTable)
//     .set(newUserData)
//     .where(eq(usersTable.id, userId))
//     .returning();
//   return updatedUser ? updatedUser : undefined;
// }

// /**
//  *  A query to delete a user from the database
//  * @param userId - ID of user to delete from the database
//  * @returns ID of user deleted from the database or undefined if user not found
//  */
// export async function deleteUser(userId: number) {
//   const [deletedUser] = await db
//     .delete(usersTable)
//     .where(eq(usersTable.id, userId))
//     .returning({ deletedId: usersTable.id });
//   return deletedUser ? deletedUser.deletedId : undefined;
// }

