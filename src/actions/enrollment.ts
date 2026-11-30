"use server";
import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import * as z from "zod";
import { paths } from "@/lib/paths";
import { JoinClassFormState } from "@/components/Student/JoinClassForm";
import { getStudentByUserId } from "@/lib/db/query/students";
import {
  enrollStudent,
  getClassByJoinCode,
  getInstructorRoleInClass,
} from "@/lib/db/query/classes";
import { joinCodeInput } from "@/lib/db/util/join-code";
import { genericErrorMessage } from "./constants";

// TODO: rate-limit join attempts (brute-force protection). A 6-character code can be guessed by a script.
export async function joinClass(
  prevState: JoinClassFormState,
  formData: FormData,
): Promise<JoinClassFormState> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect(paths.login());
  // The enrolled student is always the signed-in user, never anything in the form
  const userId = session.user.id;

  const joinCode = (formData.get("joinCode") as string) ?? "";
  const values = { joinCode };

  const joinForm = z.object({ joinCode: joinCodeInput });
  const result = joinForm.safeParse(values);
  if (!result.success) {
    const errors = z.flattenError(result.error);
    return {
      message: errors.formErrors.at(0),
      error: { joinCode: errors.fieldErrors.joinCode?.at(0) },
      values,
    };
  }

  const student = await getStudentByUserId(userId);
  if (!student) {
    return {
      message: "You must be registered as a student to join a class",
      error: {},
      values,
    };
  }

  let classId: number;
  try {
    const joinedClass = await getClassByJoinCode(result.data.joinCode);
    if (!joinedClass) {
      return { message: "No class found with that code", error: {}, values };
    }
    classId = joinedClass.id;

    // A class's own instructors (any role) can't also enroll in it as students
    if (await getInstructorRoleInClass(userId, classId)) {
      return {
        message: "You're already an instructor of this class",
        error: {},
        values,
      };
    }

    // Already enrolled is fine: the enrollment is left as is and the student is sent to the class
    await enrollStudent(userId, classId);
  } catch (err) {
    console.error("joinClass failed:", err);
    return { message: genericErrorMessage, error: {}, values };
  }
  // redirect() throws NEXT_REDIRECT, so it must stay outside the try/catch
  redirect(paths.viewClassPageAsStudent(userId, String(classId)));
}
