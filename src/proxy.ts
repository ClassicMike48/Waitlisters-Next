import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { paths } from "@/lib/paths";

// Route protection. Next 16 runs proxy on the Node runtime, so the full session can be validated here.
// Class-level access (instructor vs student of [classid]) needs domain tables and belongs in the pages themselves.
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = await auth.api.getSession({ headers: request.headers });
  const redirectTo = (path: string) =>
    NextResponse.redirect(new URL(path, request.url));

  const isAuthPage =
    pathname === paths.login() || pathname === paths.register();

  if (isAuthPage) {
    // Already signed in (including returning from the GitHub OAuth callback)
    return session
      ? redirectTo(paths.userDashboard(session.user.id))
      : NextResponse.next();
  }

  // Everything else in the matcher is under /dashboard
  if (!session) return redirectTo(paths.login());

  // /dashboard -> /dashboard/{id}; /dashboard/{otherId}/... -> own dashboard
  const [, , userId] = pathname.split("/");
  if (userId !== session.user.id) {
    return redirectTo(paths.userDashboard(session.user.id));
  }

  return NextResponse.next();
}

//routes where this proxy (middleware) applies
export const config = {
  matcher: ["/dashboard", "/dashboard/:path*", "/login", "/register"],
};
