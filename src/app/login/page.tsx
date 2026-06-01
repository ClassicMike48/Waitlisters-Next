//TODO A simple form for logging in users.
import UserAvatar from "@/components/Login/UserAvatar";
import LoginForm from "../../components/Login/LoginForm";
import { OAuthLogin, emailLogin, emailSignUp, logOutUser } from "@/actions/index";
import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
import TextInput from "@/components/Login/TextInput";
export default async function LoginPage() {
  const heads = await headers();
  console.log(heads);
  const session = await auth.api.getSession({
    headers: heads
  });

  if(session) {
    return <div>Logged in</div>;
  }
  return (
    <>
      {/* <LoginForm login={OAuthLogin} /> */}
      {/* <LoginForm login={emailLogin} /> */}
      <form action={emailLogin}>
        <TextInput
          id="email-input"
          label="Email"
          type="email"
          inputName="email"
          autoComplete="email"
          placeholder="@email.com"
          className="text-gray-300/30"
          required
        />
        <TextInput
          id="password-input"
          label="Password"
          type="password"
          inputName="password"
          autoComplete="password"
          required
        />
        <button type="submit"> Login </button>
      </form>
      <form action={emailSignUp}>
        <TextInput
          id="email-input"
          label="Email"
          type="email"
          inputName="email"
          autoComplete="email"
          placeholder="@email.com"
          className="text-gray-300/30"
          required
        />
        <TextInput
          id="name-input"
          label="Name"
          type="text"
          inputName="name"
          autoComplete="name"
          placeholder="@email.com"
          className="text-gray-300/30"
          required
        />
        <TextInput
          id="password-input"
          label="Password"
          type="password"
          inputName="password"
          autoComplete="password"
          required
        />
        <button type="submit"> Login </button>
      </form>
      <UserAvatar />
      {`${session}`}
      {session ? (
        <form action={logOutUser}>
          <button type="submit">Log out</button>
        </form>
      ) : null}
    </>
  );
}
