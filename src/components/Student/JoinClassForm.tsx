"use client";
import { useActionState, useState } from "react";
import { joinClass } from "@/actions/enrollment";
import {
  Input,
  Label,
  Field,
  Button,
  Description,
  Dialog,
  DialogPanel,
  DialogTitle,
  DialogBackdrop,
} from "@headlessui/react";
import { joinCodeLength } from "@/lib/db/schema/constants";

export interface JoinClassFormState {
  message?: string;
  // Field errors
  error: {
    joinCode?: string;
  };
  // Values echoed back so the form can repopulate after a failed submit
  values?: {
    joinCode?: string;
  };
}

export default function JoinClassForm() {
  const [isOpen, setIsOpen] = useState(false);
  const [formState, formAction, isPending] = useActionState(joinClass, {
    error: {},
  });
  return (
    <>
      <Button type="button" onClick={() => setIsOpen(true)}>
        Join class
      </Button>
      <Dialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        className="relative z-50"
      >
        <DialogBackdrop className="fixed inset-0 bg-black/50" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <DialogPanel className="w-full max-w-lg rounded border bg-white p-4 text-black">
            <DialogTitle>Join a class</DialogTitle>
            <form action={formAction}>
              <Field>
                <Label>Join code</Label>
                <Description>
                  Ask your instructor for the class code.
                </Description>
                <Input
                  id="join-code-input"
                  type="text"
                  name="joinCode"
                  className="font-mono uppercase"
                  // Allows a little surrounding whitespace, which the server trims
                  maxLength={joinCodeLength + 4}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  defaultValue={formState.values?.joinCode}
                  invalid={!!formState.error.joinCode}
                  required
                ></Input>
                {formState.error.joinCode ? (
                  <Description>{formState.error.joinCode}</Description>
                ) : null}
              </Field>
              {formState.message ? (
                <p role="alert">{formState.message}</p>
              ) : null}
              <Button type="button" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Joining..." : "Join"}
              </Button>
            </form>
          </DialogPanel>
        </div>
      </Dialog>
    </>
  );
}
