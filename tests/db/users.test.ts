import { describe, it, beforeEach, afterEach, assert } from "vitest";
import { usersTable, User, NewUser } from "@/db/schema/users";
import {
  createUser,
  deleteUser,
  deleteUser,
  getUserByEmail,
  getUserById,
  updateUser,
} from "@/db/query/users";
import { db } from "@/db";

describe("CRUD operations on users table", () => {
  beforeEach(async () => {
    //seed the database
    //hashed password will contain plain-text for testing purposes only.
    const user1: NewUser = {
      firstName: "Jerry",
      lastName: "Jeraldson",
      age: 19,
      email: "fake1@gmail.com",
      username: "Jerry356",
      hashedPassword: "1234",
    };
    const user2: NewUser = {
      firstName: "Sarah",
      lastName: "Johnson",
      age: 23,
      email: "fake2@gmail.com",
      username: "SherryBerry98",
      hashedPassword: "29159558123",
    };
    const user3: NewUser = {
      firstName: "Adam",
      lastName: "Samuelson",
      age: 48,
      email: "fake3@gmail.com",
      username: "TheAdam1776",
      hashedPassword: "1776",
    };
    const user4: NewUser = {
      firstName: "George",
      lastName: "Washer",
      age: 76,
      email: "fake4@gmail.com",
      username: "GeorgeFirst1776",
      hashedPassword: "123959586",
    };
    await Promise.all([
      createUser(user1),
      createUser(user2),
      createUser(user3),
      createUser(user4),
    ]);
  });

  afterEach(async () => {
    //clear user table for next test
    await db.delete(usersTable);
  });

  it("Should retrieve a user from the database by email", async () => {
    //existing user in database with email: fake1@gmail.com see beforeEach()
    const email = "fake1@gmail.com";
    const name = "Jerry";
    const dbUser = await getUserByEmail(email);
    assert.isDefined(
      dbUser,
      `User should be present in the database with email: ${email}`,
    );
    assert.strictEqual(
      dbUser.firstName,
      name,
      "Name should match from previous insert",
    );
  });

  it("Should create a new user and return user ID", async () => {
    const toAdd: NewUser = {
      firstName: "Dave",
      lastName: "Davidson",
      age: 22,
      email: "fake5@gmail.com",
      username: "Davey146",
      hashedPassword: "4321",
    };

    const newUserId = await createUser(toAdd);
    assert.isDefined(
      newUserId,
      "Failed to insert user. Check for db restraint that could prevent insertion",
    );
    const dbUser = await getUserById(newUserId);
    assert.isDefined(dbUser, "Failed to retrieve the new user from the db");

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, createdAt, updatedAt, ...userDetails } = dbUser as User; //remove unrelated db info
    assert.deepEqual(
      toAdd,
      userDetails,
      "Objects should match after storing info in db",
    );
  });

  describe("Create operations fail when database restraints are enforced", async () => {
    it("Should fail to create a user with the same email", async () => {
      const toAdd: NewUser = {
        firstName: "Dave",
        lastName: "Davidson",
        age: 22,
        email: "fake1@gmail.com", //email matches a user in the database, see beforeEach()
        username: "Davey146",
        hashedPassword: "4321",
      };

      const newUserId = await createUser(toAdd);
      assert.isUndefined(
        newUserId,
        "Insert should fail since a user already exists with the current email",
      );
    });

    it("Should fail to create a user with the same username", async () => {
      const toAdd: NewUser = {
        firstName: "Dave",
        lastName: "Davidson",
        age: 22,
        email: "fake1@gmail.com",
        username: "Jerry356", //username matches a user in the database, see beforeEach()
        hashedPassword: "4321",
      };

      const newUserId = await createUser(toAdd);
      assert.isUndefined(
        newUserId,
        "Insert should fail since a user already exists with the current email",
      );
    });
  });

  describe("Should update user info successfully", async () => {
    it("Should only update provided user info", async () => {
      //existing user in database with email: fake1@gmail.com see beforeEach()
      //Get existing user
      const email = "fake1@gmail.com";
      const dbUser = await getUserByEmail(email);
      assert.isDefined(
        dbUser,
        `User should be present in the database with email: ${email}`,
      );
      //update only username
      const updateInfo = {
        username: "different@gmail.com",
      };
      const updatedUser = await updateUser(dbUser.id, updateInfo);
      assert.isDefined(
        updatedUser,
        `User should be present in the database with ID: ${dbUser.id}`,
      );
      assert.equal(
        updatedUser.username,
        updateInfo.username,
        "Database username should now match the provided username",
      );

      const { username: u1, updatedAt: a1, ...before } = dbUser;
      const { username: u2, updatedAt: a2, ...after } = updatedUser;

      assert.notEqual(u1, u2, "Usernames should not match after update");
      assert.notEqual(
        a1,
        a2,
        "updateAt time should have changed when the username was updated",
      );
      assert.deepEqual(
        after,
        before,
        "Only user content provided to update should have been modified",
      );
    });
  });

  describe("Should delete a user given a user by UserId", async () => {
    it("Should delete a user given a valid user ID", async () => {
      //existing user in database with email: fake1@gmail.com see beforeEach()
      //Get existing user
      const email = "fake1@gmail.com";
      const dbUser = await getUserByEmail(email);
      assert.isDefined(
        dbUser,
        `User should be present in the database with email: ${email}`,
      );

      //delete unit
      const deleteResult = await deleteUser(dbUser.id);
      assert.isDefined(
        deleteResult,
        "This delete should have been successful since the user is in the database",
      );

      const verifyDelete = await getUserByEmail(email); //User no longer present
      assert.isUndefined(
        verifyDelete,
        "User should no longer exist in the database",
      );
    });
  });
});
