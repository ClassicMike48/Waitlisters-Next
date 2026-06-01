"use server";
import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
import * as argon2 from "argon2";
import {redirect}  from "next/navigation";

export async function loginUser(
  formState: { message: string },
  formData: FormData,
) {
  //do authentication logic.
  return {
    message: "Not implemented yet",
  };
}

export async function emailLogin(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  await auth.api.signInEmail({
    body: {
      email,
      password,
    },
  });
  redirect("/login");
}

export async function emailSignUp(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const name = formData.get("name") as string;
  const response = await auth.api.signUpEmail({
    body: {
      name,
      email,
      password,
    },
  });
  redirect("/login");
}

//export type OAuthProviders = "github";
export async function OAuthLogin() {
  await auth.api.signInSocial({
    body: {
      provider: "github",
    },
    asResponse: true
  });
  redirect("/login");
}



export async function logOutUser() {
  await auth.api.signOut({
    headers: await headers(),
  });
  redirect("/login");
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
