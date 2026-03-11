import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { usersTable, User, NewUser } from "@/db/schema/users";
import { createUser } from "@/db/query/users";
import { db } from "@/db";
import { afterEach, beforeEach } from "node:test";

describe("CRUD operations on users table", () => {
  beforeEach(async () => {
    //seed the database
    //hashed password will contain plain-text for testing purposes only.
    const user1: NewUser = {
      firstName: "Jerry",
      lastName: "Jeraldson",
      age: 19,
      email: "fake1@gmail.com",
      hashedPassword: "1234",
      username: "Jerry356",
    };
    const user2: NewUser = {
      firstName: "Sarah",
      lastName: "Johnson",
      age: 23,
      email: "fake2@gmail.com",
      hashedPassword: "29159558123",
      username: "SherryBerry98",
    };
    const user3: NewUser = {
      firstName: "Adam",
      lastName: "Samuelson",
      age: 48,
      email: "fake3@gmail.com",
      hashedPassword: "1776",
      username: "TheAdam1776",
    };
    const user4: NewUser = {
      firstName: "George",
      lastName: "Washer",
      age: 76,
      email: "fake4@gmail.com",
      hashedPassword: "123959586",
      username: "GeorgeFirst1776",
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
    db.delete(usersTable);
  });

  it("should create a new user and return user ID", async () =>{
    const toAdd: NewUser = {
      firstName: "Dave",
      lastName: "Davidson",
      age: 22,
      email: "fake5@gmail.com",
      hashedPassword: "4321",
      username: "Davey146",
    }; 
  });
});
