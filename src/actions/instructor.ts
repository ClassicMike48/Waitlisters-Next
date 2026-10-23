"use server";
import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import * as z from "zod";
import { paths } from "@/lib/paths";
import { InstructorFormState } from "@/components/Instructor/InstructorRegisterForm";
import { createInstructor } from "@/lib/db/query/instructors";
import {
  instructorBioMaxLength,
  instructorUsernameMaxLength,
} from "@/lib/db/schema/constants";
import { getUniqueViolation } from "@/lib/db/util/util";
import { genericErrorMessage } from "./constants";

export async function registerInstructor(
  prevState: InstructorFormState,
  formData: FormData,
): Promise<InstructorFormState> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect(paths.login());
  // The instructor is always keyed to the signed-in user, never to anything in the form
  const userId = session.user.id;

  const instructorForm = z.object({
    username: z
      .string()
      .trim()
      .min(1, "Username is required")
      .max(
        instructorUsernameMaxLength,
        `Username must be at most ${instructorUsernameMaxLength} characters`,
      ),
    bio: z
      .string()
      .trim()
      .max(
        instructorBioMaxLength,
        `Bio must be at most ${instructorBioMaxLength} characters`,
      ),
  });

  const username = (formData.get("username") as string) ?? "";
  const bio = (formData.get("bio") as string) ?? "";
  const values = { username, bio };

  const result = instructorForm.safeParse(values);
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
    await createInstructor({
      userId,
      username: result.data.username,
      bio: result.data.bio || null,
    });
  } catch (err) {
    const violation = getUniqueViolation(err);
    if (violation?.constraint === "instructors_username_unique") {
      return { error: { username: "That username is already taken" }, values };
    }
    if (violation) {
      return {
        message: "You are already registered as an instructor",
        error: {},
        values,
      };
    }
    console.error("registerInstructor failed:", err);
    return { message: genericErrorMessage, error: {}, values };
  }
  // redirect() throws NEXT_REDIRECT, so it must stay outside the try/catch
  redirect(paths.userDashboard(userId));
}
