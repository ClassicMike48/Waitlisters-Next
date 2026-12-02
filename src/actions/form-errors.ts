// Kept out of the "use server" action files, which may only export async functions.
import * as z from "zod";

/**
 * Turns a failed Zod parse into the `message` / `error` parts of a form state,
 * keeping the first error for the form and for each field.
 * The field keys come from the schema, so a new schema field can't be left out.
 */
// TODO Consider returning more than just the first error, and how that'll affect the frontend forms
export function firstErrors<T>(error: z.ZodError<T>): {
  message?: string;
  error: { [K in keyof T]?: string };
} {
  const { formErrors, fieldErrors } = z.flattenError(error);
  const firstFieldErrors: { [K in keyof T]?: string } = {};
  for (const key in fieldErrors) {
    firstFieldErrors[key] = fieldErrors[key]?.at(0);
  }
  return { message: formErrors.at(0), error: firstFieldErrors };
}
