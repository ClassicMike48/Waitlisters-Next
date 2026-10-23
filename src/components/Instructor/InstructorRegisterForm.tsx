"use client";
import { useActionState } from "react";
import { registerInstructor } from "@/actions/instructor";
import {
  Input,
  Label,
  Field,
  Button,
  Description,
  Textarea,
} from "@headlessui/react";
import {
  instructorBioMaxLength,
  instructorUsernameMaxLength,
} from "@/lib/db/schema/constants";

export interface InstructorFormState {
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

interface InstructorRegisterFormProps {
  defaultUsername?: string;
}
function InstructorRegisterForm({
  defaultUsername,
}: InstructorRegisterFormProps) {
  const [formState, formAction, isPending] = useActionState(
    registerInstructor,
    { error: {} },
  );
  return (
    <form action={formAction}>
      <h3>Register as an instructor</h3>
      <Field>
        <Label>Instructor username</Label>
        <Input
          id="instructor-username-input"
          type="text"
          name="username"
          className="text-gray-300/30"
          maxLength={instructorUsernameMaxLength}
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
          id="instructor-bio-input"
          name="bio"
          placeholder="Tell your students a little about yourself"
          className="text-gray-300/30"
          maxLength={instructorBioMaxLength}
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

export default InstructorRegisterForm;
