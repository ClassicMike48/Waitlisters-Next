"use server";
import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import * as z from "zod";
import { paths } from "@/lib/paths";
import { ClassFormState } from "@/components/Instructor/CreateClassForm";
import { RegenerateJoinCodeState } from "@/components/Instructor/RegenerateJoinCodeForm";
import { getInstructorByUserId } from "@/lib/db/query/instructors";
import {
  createClassForInstructor,
  getInstructorRoleInClass,
  regenerateJoinCode,
} from "@/lib/db/query/classes";
import {
  classDescriptionMaxLength,
  classNameMaxLength,
} from "@/lib/db/schema/constants";
import { getUniqueViolation } from "@/lib/db/util/util";
import { genericErrorMessage } from "./constants";

export async function createClass(
  prevState: ClassFormState,
  formData: FormData,
): Promise<ClassFormState> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect(paths.login());
  // The class owner is always the signed-in user, never anything in the form
  const userId = session.user.id;

  const name = (formData.get("name") as string) ?? "";
  const description = (formData.get("description") as string) ?? "";
  const values = { name, description };

  const instructor = await getInstructorByUserId(userId);
  if (!instructor) {
    return {
      message: "You must be registered as an instructor to create a class",
      error: {},
      values,
    };
  }

  const classForm = z.object({
    name: z
      .string()
      .trim()
      .min(1, "Class name is required")
      .max(
        classNameMaxLength,
        `Class name must be at most ${classNameMaxLength} characters`,
      ),
    description: z
      .string()
      .trim()
      .max(
        classDescriptionMaxLength,
        `Description must be at most ${classDescriptionMaxLength} characters`,
      ),
  });

  const result = classForm.safeParse(values);
  if (!result.success) {
    const errors = z.flattenError(result.error);
    return {
      message: errors.formErrors.at(0),
      error: {
        name: errors.fieldErrors.name?.at(0),
        description: errors.fieldErrors.description?.at(0),
      },
      values,
    };
  }

  let classId: number;
  try {
    const created = await createClassForInstructor(userId, {
      name: result.data.name,
      description: result.data.description || null,
    });
    classId = created.id;
  } catch (err) {
    if (getUniqueViolation(err)?.constraint === "classes_name_unique") {
      return {
        error: { name: "A class with that name already exists" },
        values,
      };
    }
    console.error("createClass failed:", err);
    return { message: genericErrorMessage, error: {}, values };
  }
  // redirect() throws NEXT_REDIRECT, so it must stay outside the try/catch
  redirect(paths.viewClassPageAsInstructor(userId, String(classId)));
}

export async function regenerateClassJoinCode(
  prevState: RegenerateJoinCodeState,
  formData: FormData,
): Promise<RegenerateJoinCodeState> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect(paths.login());
  const userId = session.user.id;

  const regenerateForm = z.object({
    classId: z.coerce.number().int().positive(),
  });
  const result = regenerateForm.safeParse({ classId: formData.get("classId") });
  if (!result.success) return { message: genericErrorMessage };
  const { classId } = result.data;

  // Only the main instructor can see the code, so only they may replace it
  const role = await getInstructorRoleInClass(userId, classId);
  if (role !== "main") {
    return {
      message: "Only the main instructor can regenerate the join code",
    };
  }

  try {
    await regenerateJoinCode(classId);
  } catch (err) {
    console.error("regenerateClassJoinCode failed:", err);
    return { message: genericErrorMessage };
  }
  // Re-render the class page so it shows the new code
  revalidatePath(paths.viewClassPageAsInstructor(userId, String(classId)));
  return { success: true };
}
