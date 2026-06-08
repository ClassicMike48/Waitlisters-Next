"use client";
import { useActionState } from "react";
import TextInput from "./TextInput";
import { emailLogin } from "@/actions";
import { Input, Label, Field, Button } from "@headlessui/react";
import { email, string } from "@node_modules/zod/index.cjs";
interface LoginFormProps {
  login: () => Promise<void>;
}

interface FormState {
  message: string,
  error:{
    email: string,
    password: string,
  }
}
function LoginForm() {
  // const [formResponse, loginAction] = useActionState(loginUser, {
  //   message: "",
  // });

  const [state, formAction] = useActionState(emailLogin, {message: "", FormState: {email: "", password: ""}});
  return (
    <>
      <form action={emailLogin} className="bg-amber-800">
        <h2> Waitlisters - Login </h2>
        <Field>
          <Label>Email</Label>
          <Input
            name="email"
            id="email-input"
            type="email"
            autoComplete="email"
            placeholder="@email.com"
            className="text-gray-300/30"
            required
          ></Input>
        </Field>
        <Field>
          <Label>Password</Label>
          <Input
            id="password-input"
            type="password"
            name="password"
            autoComplete="password"
            required
          ></Input>
        </Field>
        <Button type="submit">Login</Button>
      </form>
      {/* <div>{formResponse ? <div>{formResponse.message}</div> : null}</div> */}

      {/* <form action={login}>
        <button type="submit"> Signin with GitHub</button>
      </form> */}
    </>
  );
}

export default LoginForm;
