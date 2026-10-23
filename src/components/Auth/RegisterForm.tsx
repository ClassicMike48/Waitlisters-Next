"use client";
import { useActionState } from "react";
import Link from "next/link";
import { emailSignUp } from "@/actions/auth";
import { Input, Label, Field, Button, Description } from "@headlessui/react";
import {
  passwordRegexStrict,
  passwordRuleDescription,
} from "@/lib/auth/constants";
import { paths } from "@/lib/paths";

export interface RegisterFormState {
  message?: string;
  error: {
    username?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  };
  // Non-secret values echoed back so the form can repopulate after a failed submit
  values?: {
    username?: string;
    email?: string;
  };
}
function RegisterForm() {
  const [formState, formAction, isPending] = useActionState(emailSignUp, {
    error: {
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });
  return (
    <>
      <form action={formAction} className="bg-blue-900">
        <h2>Waitlisters - Register</h2>
        <Field>
          <Label>Username</Label>
          <Input
            id="name-input"
            type="text"
            name="username"
            autoComplete="username"
            placeholder="John"
            className="text-gray-300/30"
            defaultValue={formState.values?.username}
            invalid={!!formState.error.username}
            required
          ></Input>
          {formState.error.username ? (
            <Description>{formState.error.username}</Description>
          ) : null}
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
            id="password-input-1"
            type="password"
            name="password"
            autoComplete="new-password"
            pattern={passwordRegexStrict}
            title={passwordRuleDescription}
            invalid={!!formState.error.password}
            required
          ></Input>
          {formState.error.password ? (
            <Description>{formState.error.password}</Description>
          ) : null}
        </Field>
        <Field>
          <Label>Re-Type Password</Label>
          <Input
            id="password-input-2"
            type="password"
            name="confirm"
            autoComplete="new-password"
            pattern={passwordRegexStrict}
            title={passwordRuleDescription}
            invalid={!!formState.error.confirmPassword}
            required
          ></Input>
          {formState.error.confirmPassword ? (
            <Description>{formState.error.confirmPassword}</Description>
          ) : null}
        </Field>
        {formState.message ? <p role="alert">{formState.message}</p> : null}
        <Button type="submit" disabled={isPending}>
          {isPending ? "Signing up..." : "Sign up"}
        </Button>
      </form>
      <p>
        Already have an account? <Link href={paths.login()}>Log in</Link>
      </p>
    </>
  );
}

export default RegisterForm;
