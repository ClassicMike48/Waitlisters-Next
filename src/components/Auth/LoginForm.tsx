"use client";
import { useActionState } from "react";

import { emailLogin } from "@/actions";
import { Input, Label, Field, Button } from "@headlessui/react";
import { passwordRegexStrict } from "@/lib/auth/constants";
interface LoginFormProps {
  login: () => Promise<void>;
}

// export interface LoginFormState {
//   message?: string;
//   field: {
//     email: {
//       entry: string;
//       error: string;
//     };
//     password: {
//       entry: string;
//       error: string;
//     };
//   };
// }

export interface LoginFormState {
  message?: string;
  error: {
    email?: string;
    password?: string;
  };
}
export const defaultFormState: LoginFormState = {
  error: {
    email: "",
    password: "",
  },
};

function LoginForm() {
  const [formState, formAction] = useActionState(emailLogin, defaultFormState);
  return (
    <>
      <form action={formAction} className="bg-amber-800">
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
            pattern={passwordRegexStrict}
            title="password must contain 1 number(0-9), 1 uppercase letters, 1 lowercase letters, 1 special character, 8-16 characters, and no spaces"
            required
          ></Input>
        </Field>
        {/* Add in OAuth providers  */}
        <Button type="submit">Login</Button>
      </form>
    </>
  );
}

export default LoginForm;
