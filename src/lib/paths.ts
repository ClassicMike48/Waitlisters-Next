import { pgIntegerMax } from "@/lib/db/schema/constants";

// Path helper utilities for common path navigation actions
export const paths = {
  home() {
    return "/";
  },
  login() {
    return "/login";
  },
  register() {
    return "/register";
  },
  userDashboard(userId: string) {
    return `/dashboard/${userId}`;
  },
  viewClassPageAsInstructor(userId: string, classId: string) {
    return `/dashboard/${userId}/${classId}/instructor`;
  },
  viewClassPageAsStudent(userId: string, classId: string) {
    return `/dashboard/${userId}/${classId}/student`;
  },
};

/**
 * Parses a [classid] route segment
 * @returns the class ID, or undefined if the segment isn't a positive integer
 * that fits in a Postgres `integer` column
 */
export function parseClassId(segment: string): number | undefined {
  if (!/^[1-9]\d*$/.test(segment)) return undefined;
  const classId = Number(segment);
  // Larger values make Postgres throw an out-of-range error instead of finding no row
  return classId <= pgIntegerMax ? classId : undefined;
}
