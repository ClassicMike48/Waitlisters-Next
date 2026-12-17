// Length limits shared by server-side Zod validation and client-side maxLength attributes
export const usernameMaxLength = 50;
export const bioMaxLength = 500;
export const classNameMaxLength = 255;
export const classDescriptionMaxLength = 500;
export const joinCodeLength = 6;
// Uppercase only, without look-alikes (O/0, I/L/1), since students often copy codes off a projector or whiteboard.
// Student input is uppercased before lookup (see src/lib/db/util/join-code.ts), so L is excluded to avoid confusion with a typed l.
export const joinCodeAlphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
// Largest value a Postgres `integer` column (e.g. classes.id) can hold
export const pgIntegerMax = 2_147_483_647;
// Unique index on (classes.mainInstructorId, lower(classes.name)). Postgres reports its name as the violated constraint
export const classNameUniqueConstraint =
  "classes_mainInstructorId_lowerName_unique";
