"use client";
import { useActionState } from "react";
import Link from "next/link";

import { emailLogin, OAuthLogin } from "@/actions/auth";
import { Input, Label, Field, Button, Description } from "@headlessui/react";
import { paths } from "@/lib/paths";

export interface LoginFormState {
  message?: string;
  error: {
    email?: string;
    password?: string;
  };
  // Non-secret values echoed back so the form can repopulate after a failed submit
  values?: {
    email?: string;
  };
}
export const defaultFormState: LoginFormState = {
  error: {
    email: "",
    password: "",
  },
};

function LoginForm() {
  const [formState, formAction, isPending] = useActionState(
    emailLogin,
    defaultFormState,
  );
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
            defaultValue={formState.values?.email}
            invalid={!!formState.error.email}
            required
          ></Input>
          {formState.error.email ? (
            <Description>{formState.error.email}</Description>
          ) : null}
        </Field>
        <Field>
          <Label>Password</Label>
          <Input
            id="password-input"
            type="password"
            name="password"
            autoComplete="current-password"
            invalid={!!formState.error.password}
            required
          ></Input>
          {formState.error.password ? (
            <Description>{formState.error.password}</Description>
          ) : null}
        </Field>
        {formState.message ? <p role="alert">{formState.message}</p> : null}
        <Button type="submit" disabled={isPending}>
          {isPending ? "Logging in..." : "Login"}
        </Button>
      </form>
      {/* OAuth providers live in their own form, since forms can't be nested */}
      <form action={OAuthLogin}>
        <Button type="submit">Sign in with GitHub</Button>
      </form>
      <p>
        Don&apos;t have an account?{" "}
        <Link href={paths.register()}>Register</Link>
      </p>
    </>
  );
}

export default LoginForm;
