"use server";
import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
import * as argon2 from "argon2";
import { redirect } from "next/navigation";
import { FormState as EmailFormState } from "@/components/Auth/LoginForm";
import * as z from "zod";
export async function loginUser(
  formState: { message: string },
  formData: FormData,
) {
  //do authentication logic.
  return {
    message: "Not implemented yet",
  };
}

export async function emailLogin(
  prevState: EmailFormState,
  formData: FormData,
) {
  const emailForm = z.object({
    email: z.email(),
    password: z.string(),
  })

  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  
  //Do validation with zod
  const validationResult = emailForm.safeParse({email,password});
  if(!validationResult.success){
    //return error stuff
    const errors = validationResult.error.issues;
    //return EmailFormState object that can be used to update the UI and explain how the info can be improved.
  } 

  const safeData = validationResult.data;



  //Everything is good, attempt sign-in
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
    asResponse: true,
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
