"use server";
import { requireUserId } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import * as z from "zod";
import { parseClassId, paths } from "@/lib/paths";
import type { ClassFormState, RegenerateJoinCodeState } from "./form-state";
import { getInstructorByUserId } from "@/lib/db/query/instructors";
import {
  createClassForInstructor,
  getInstructorRoleInClass,
  getMainInstructorClassByName,
  regenerateJoinCode,
} from "@/lib/db/query/classes";
import {
  classDescriptionMaxLength,
  classNameMaxLength,
  classNameUniqueConstraint,
} from "@/lib/db/schema/constants";
import { getUniqueViolation } from "@/lib/db/util/util";
import { canManageJoinCode } from "@/lib/permissions";
import { genericErrorMessage } from "./constants";
import { firstErrors } from "./form-errors";

export async function createClass(
  prevState: ClassFormState,
  formData: FormData,
): Promise<ClassFormState> {
  // The class owner is always the signed-in user, never anything in the form
  const userId = await requireUserId();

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
  if (!result.success) return { ...firstErrors(result.error), values };

  let classId: number;
  try {
    const created = await createClassForInstructor(userId, {
      name: result.data.name,
      description: result.data.description || null,
    });
    classId = created.id;
  } catch (err) {
    if (getUniqueViolation(err)?.constraint === classNameUniqueConstraint) {
      // Names match case-insensitively, so show the existing class's name as saved rather than as typed
      const existing = await getMainInstructorClassByName(
        userId,
        result.data.name,
      ).catch((lookupErr: unknown) => {
        console.error("createClass name lookup failed:", lookupErr);
        return undefined;
      });
      const savedName = existing?.name ?? result.data.name;
      return {
        error: {
          name: `You already have a class named "${savedName}". Add a term or section to tell them apart.`,
        },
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
  const userId = await requireUserId();

  // Same rules as the [classid] route segment, so out-of-range ids never reach the DB
  const rawClassId = formData.get("classId");
  const classId =
    typeof rawClassId === "string" ? parseClassId(rawClassId) : undefined;
  if (classId === undefined) return { message: genericErrorMessage };

  // Only instructors who can see the code may replace it
  const role = await getInstructorRoleInClass(userId, classId);
  if (!canManageJoinCode(role)) {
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
