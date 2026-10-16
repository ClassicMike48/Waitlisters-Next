//TODO Dash board page showing a list of classes for instructor / students as applicable
import UserAvatar from "@/components/Auth/UserAvatar";
import { logOutUser } from "@/actions";
import { auth } from "@/lib/auth/auth";
import { pick } from "@/lib/db/util/util";
import { headers } from "next/headers";

export default async function dashboard() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return (
    <div>
      <h2>Dashboard</h2>
      {session ? (
        <>
          <p>Signed in as {session.user.name}</p>
          <UserAvatar userInfo={pick(session.user, ["id", "name", "image"])} />
          <form action={logOutUser}>
            <button type="submit">Log out</button>
          </form>
        </>
      ) : null}
    </div>
  );
}
