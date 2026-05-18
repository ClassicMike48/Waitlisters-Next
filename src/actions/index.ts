"use server";
import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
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

export async function emailLogin(email: string, password: string) {
  const response = await auth.api.signInEmail({
    body: {
      email,
      password,
    },
    asResponse: true, // returns a response object instead of data
  });
}

//export type OAuthProviders = "github";
export async function OAuthLogin() {
  await auth.api.signInSocial({
    body: {
      provider: "github",
    },
  });
}

export async function logOutUser() {
  await auth.api.signOut({
    headers: await headers(),
  });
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
