import type { InstructorRole } from "@/lib/db/query/classes";

/**
 * Whether an instructor with this role may see and regenerate a class's join code.
 * The class page (which hides the code) and the regenerate action (which enforces it)
 * both use this, so they can't disagree when the rule changes.
 */
// TODO: let a class opt in to showing the join code to co-instructors and TAs
export function canManageJoinCode(role: InstructorRole | undefined): boolean {
  return role === "main";
}
