"use server";
import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import * as z from "zod";
import { paths } from "@/lib/paths";
import { StudentFormState } from "@/components/Student/StudentRegisterForm";
import { createStudent } from "@/lib/db/query/students";
import { bioMaxLength, usernameMaxLength } from "@/lib/db/schema/constants";
import { getUniqueViolation } from "@/lib/db/util/util";
import { genericErrorMessage } from "./constants";

export async function registerStudent(
  prevState: StudentFormState,
  formData: FormData,
): Promise<StudentFormState> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect(paths.login());
  // The student is always keyed to the signed-in user, never to anything in the form
  const userId = session.user.id;

  const studentForm = z.object({
    username: z
      .string()
      .trim()
      .min(1, "Username is required")
      .max(
        usernameMaxLength,
        `Username must be at most ${usernameMaxLength} characters`,
      ),
    bio: z
      .string()
      .trim()
      .max(bioMaxLength, `Bio must be at most ${bioMaxLength} characters`),
  });

  const username = (formData.get("username") as string) ?? "";
  const bio = (formData.get("bio") as string) ?? "";
  const values = { username, bio };

  const result = studentForm.safeParse(values);
  if (!result.success) {
    const errors = z.flattenError(result.error);
    return {
      message: errors.formErrors.at(0),
      error: {
        username: errors.fieldErrors.username?.at(0),
        bio: errors.fieldErrors.bio?.at(0),
      },
      values,
    };
  }

  try {
    await createStudent({
      userId,
      username: result.data.username,
      bio: result.data.bio || null,
    });
  } catch (err) {
    const violation = getUniqueViolation(err);
    if (violation?.constraint === "students_username_unique") {
      return { error: { username: "That username is already taken" }, values };
    }
    if (violation) {
      return {
        message: "You are already registered as a student",
        error: {},
        values,
      };
    }
    console.error("registerStudent failed:", err);
    return { message: genericErrorMessage, error: {}, values };
  }
  // redirect() throws NEXT_REDIRECT, so it must stay outside the try/catch
  redirect(paths.userDashboard(userId));
}
