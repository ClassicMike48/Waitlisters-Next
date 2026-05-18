//TODO A simple form for logging in users.
import UserAvatar from "@/components/Login/UserAvatar";
import LoginForm from "../../components/Login/LoginForm";
import { OAuthLogin, logOutUser } from "@/actions/index";
import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
export default async function LoginPage() {
  const session = await auth.api.getSession({
  headers: await headers(),
})
  return (
    <>
      <LoginForm login={OAuthLogin} />
      <UserAvatar />
      {session ? (
        <form action={logOutUser}>
          <button type="submit">Log out</button>
        </form>
      ) : null}
    </>
  );
}
