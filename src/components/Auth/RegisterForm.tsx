"use client";
import { useActionState } from "react";
import { emailSignUp } from "@/actions";
import { Input, Label, Field, Button } from "@headlessui/react";
interface LoginFormProps {
  login: () => Promise<void>;
}
function RegisterForm() {
  // const [formResponse, loginAction] = useActionState(loginUser, {
  //   message: "",
  // });
  return (
    <>
      <form action={emailSignUp} className="bg-blue-900">
        <h2>Waitlisters - Register</h2>
        <Field>
          <Label>Username</Label>
          <Input
            id="name-input"
            type="text"
            name="username"
            autoComplete="name"
            placeholder="John"
            className="text-gray-300/30"
            required
          ></Input>
        </Field>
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
            id="password-input-1"
            type="password"
            name="password1"
            autoComplete="password"
            required
          ></Input>
        </Field>
        <Field>
          <Label>Re-Type Password</Label>
          <Input
            id="password-input-2"
            type="password"
            name="password2"
            autoComplete="password"
            required
          ></Input>
        </Field>
        <Button type="submit">Sign up</Button>
      </form>
      {/* <div>{formResponse ? <div>{formResponse.message}</div> : null}</div> */}

      {/* <form action={login}>
        <button type="submit"> Signin with GitHub</button>
      </form> */}
    </>
  );
}

export default RegisterForm;
