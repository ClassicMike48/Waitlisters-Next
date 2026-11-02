"use client";
import { useActionState } from "react";
import { registerStudent } from "@/actions/student";
import {
  Input,
  Label,
  Field,
  Button,
  Description,
  Textarea,
} from "@headlessui/react";
import { bioMaxLength, usernameMaxLength } from "@/lib/db/schema/constants";

export interface StudentFormState {
  message?: string;
  error: {
    username?: string;
    bio?: string;
  };
  // Values echoed back so the form can repopulate after a failed submit
  values?: {
    username?: string;
    bio?: string;
  };
}

interface StudentRegisterFormProps {
  defaultUsername?: string;
}
function StudentRegisterForm({ defaultUsername }: StudentRegisterFormProps) {
  const [formState, formAction, isPending] = useActionState(registerStudent, {
    error: {},
  });
  return (
    <form action={formAction}>
      <h3>Register as a student</h3>
      <Field>
        <Label>Student username</Label>
        <Input
          id="student-username-input"
          type="text"
          name="username"
          className="text-gray-300/30"
          maxLength={usernameMaxLength}
          defaultValue={formState.values?.username ?? defaultUsername}
          invalid={!!formState.error.username}
          required
        ></Input>
        {formState.error.username ? (
          <Description>{formState.error.username}</Description>
        ) : null}
      </Field>
      <Field>
        <Label>Bio</Label>
        <Textarea
          id="student-bio-input"
          name="bio"
          placeholder="Tell your instructors a little about yourself"
          className="text-gray-300/30"
          maxLength={bioMaxLength}
          defaultValue={formState.values?.bio}
          invalid={!!formState.error.bio}
        ></Textarea>
        {formState.error.bio ? (
          <Description>{formState.error.bio}</Description>
        ) : null}
      </Field>
      {formState.message ? <p role="alert">{formState.message}</p> : null}
      <Button type="submit" disabled={isPending}>
        {isPending ? "Registering..." : "Register"}
      </Button>
    </form>
  );
}

export default StudentRegisterForm;
