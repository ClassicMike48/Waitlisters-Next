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
