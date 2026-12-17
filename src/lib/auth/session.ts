// Server-side session guards for server actions and server components
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { paths } from "@/lib/paths";

export type Session = NonNullable<
  Awaited<ReturnType<typeof auth.api.getSession>>
>;

/**
 * Returns the signed-in user's session, or redirects to the login page if there isn't one
 */
export async function requireSession(): Promise<Session> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect(paths.login());
  return session;
}

/**
 * Returns the signed-in user's id, or redirects to the login page if there isn't one.
 * Use this for identity in actions; never take a user id from form input.
 */
export async function requireUserId(): Promise<string> {
  return (await requireSession()).user.id;
}
