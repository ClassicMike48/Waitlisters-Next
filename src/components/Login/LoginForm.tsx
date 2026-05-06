"use client";
import { useActionState } from "react";
import TextInput from "./TextInput";
import { loginUser } from "@/actions";
import { signIn, signOut } from "@/auth";

interface LoginFormProps {
  login: () => Promise<void>;
}
function LoginForm({ login }: LoginFormProps) {
  const [formResponse, loginAction] = useActionState(loginUser, {
    message: "",
  });
  return (
    <>
      <form action={loginAction}>
        <h2> Waitlisters - Login </h2>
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
        <div>{formResponse ? <div>{formResponse.message}</div> : null}</div>
        <p>
          <button className="bg-amber-700" type="submit">
            {" "}
            Login{" "}
          </button>
        </p>
      </form>

      <form action={login}>
        <button type="submit"> Signin with GitHub</button>
      </form>
    </>
  );
}

export default LoginForm;
