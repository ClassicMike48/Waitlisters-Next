"use server";
import { signIn, signOut } from "@/auth";
import { User } from "@/db/schema/users";
import * as argon2 from "argon2";

export async function loginUser(
  formState: { message: string },
  formData: FormData,
) {
  //do authentication logic.
  return {
    message: "Not implemented yet",
  };
}

export async function OAuthLogin() {
  await signIn("github");
}

export async function logOutUser() {
  await signOut();
}

export async function loginUserFromDb(email: string, pwHash: string) {}

export async function hashPassword(
  password: string,
): Promise<string | undefined> {
  try {
    const hash = await argon2.hash(password);
    return hash;
  } catch (err) {
    if (err instanceof Error) {
      throw new Error(
        "An error occurred while hashing the user's password\n" + err,
      );
    }
    throw new Error("An error occurred while hashing the user's password");
  }
}

export async function verifyPassword(
  passwordHash: string,
  formPassword: string,
) {
  try {
    if (await argon2.verify(passwordHash, formPassword)) {
      //Authentication successful
      return true;
    } else {
      // Incorrect password
      return false;
    }
  } catch (err) {
    if (err instanceof Error) {
      throw new Error(
        "An error occurred while verifying the user's password\n" + err,
      );
    }
    throw new Error("An error occurred while verifying the user's password");
  }
}
