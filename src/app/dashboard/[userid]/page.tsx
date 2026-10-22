//TODO Dash board page showing a list of classes for instructor / students as applicable
import UserAvatar from "@/components/Auth/UserAvatar";
import { logOutUser } from "@/actions";
import { auth } from "@/lib/auth/auth";
import { pick } from "@/lib/db/util/util";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { paths } from "@/lib/paths";

export default async function dashboard() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  // src/proxy.ts already guards this route; this keeps the page safe on its own
  if (!session) redirect(paths.login());

  return (
    <div>
      <h2>Dashboard</h2>
      <p>Signed in as {session.user.name}</p>
      <UserAvatar userInfo={pick(session.user, ["id", "name", "image"])} />
      <form action={logOutUser}>
        <button type="submit">Log out</button>
      </form>
    </div>
  );
}
