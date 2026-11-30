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
  dashboard() {
    return "/dashboard";
  },
  userDashboard(userId: string) {
    return `/dashboard/${userId}`;
  },
  viewClassPage(classId: string) {
    return `/dashboard/${classId}`;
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
 */
export function parseClassId(segment: string): number | undefined {
  if (!/^[1-9]\d*$/.test(segment)) return undefined;
  const classId = Number(segment);
  return Number.isSafeInteger(classId) ? classId : undefined;
}
