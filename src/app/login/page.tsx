//TODO A simple form for logging in users.
import UserAvatar from "@/components/Login/UserAvatar";
import LoginForm from "../../components/Login/LoginForm";
import { OAuthLogin, logOutUser } from "@/actions/index";
import { Session } from "next-auth";
import { auth } from "@/auth";
export default async function LoginPage() {
  const session = await auth();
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
