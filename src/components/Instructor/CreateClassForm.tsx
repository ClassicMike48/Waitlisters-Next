"use client";
import { useActionState, useState } from "react";
import { createClass } from "@/actions/class";
import {
  Input,
  Label,
  Field,
  Button,
  Description,
  Textarea,
  Dialog,
  DialogPanel,
  DialogTitle,
  DialogBackdrop,
} from "@headlessui/react";
import {
  classDescriptionMaxLength,
  classNameMaxLength,
} from "@/lib/db/schema/constants";

export interface ClassFormState {
  message?: string;
  // Field errors 
  error: {
    name?: string;
    description?: string;
  };
  // Values echoed back so the form can repopulate after a failed submit
  values?: {
    name?: string;
    description?: string;
  };
}

function CreateClassForm() {
  const [isOpen, setIsOpen] = useState(false);
  const [formState, formAction, isPending] = useActionState(createClass, {
    error: {},
  });
  return (
    <>
      <Button type="button" onClick={() => setIsOpen(true)}>
        Create class
      </Button>
      <Dialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        className="relative z-50"
      >
        <DialogBackdrop className="fixed inset-0 bg-black/50" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <DialogPanel className="w-full max-w-lg rounded border bg-white p-4 text-black">
            <DialogTitle>Create a new class</DialogTitle>
            <form action={formAction}>
              <Field>
                <Label>Class name</Label>
                <Input
                  id="class-name-input"
                  type="text"
                  name="name"
                  className="text-gray-300/30"
                  maxLength={classNameMaxLength}
                  defaultValue={formState.values?.name}
                  invalid={!!formState.error.name}
                  required
                ></Input>
                {formState.error.name ? (
                  <Description>{formState.error.name}</Description>
                ) : null}
              </Field>
              <Field>
                <Label>Description</Label>
                <Textarea
                  id="class-description-input"
                  name="description"
                  placeholder="What is this class about?"
                  className="text-gray-300/30"
                  maxLength={classDescriptionMaxLength}
                  defaultValue={formState.values?.description}
                  invalid={!!formState.error.description}
                ></Textarea>
                {formState.error.description ? (
                  <Description>{formState.error.description}</Description>
                ) : null}
              </Field>
              {formState.message ? (
                <p role="alert">{formState.message}</p>
              ) : null}
              <Button type="button" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Creating..." : "Create"}
              </Button>
            </form>
          </DialogPanel>
        </div>
      </Dialog>
    </>
  );
}

export default CreateClassForm;
