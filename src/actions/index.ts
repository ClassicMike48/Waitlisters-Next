"use server";
import { signIn, signOut } from "@/auth";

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
