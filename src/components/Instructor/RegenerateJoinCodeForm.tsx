"use client";
import { useActionState, useState } from "react";
import { regenerateClassJoinCode } from "@/actions/class";
import {
  Button,
  Dialog,
  DialogPanel,
  DialogTitle,
  DialogBackdrop,
  Description,
} from "@headlessui/react";

export interface RegenerateJoinCodeState {
  message?: string;
  success?: boolean;
}

interface RegenerateJoinCodeFormProps {
  classId: number;
}
export default function RegenerateJoinCodeForm({
  classId,
}: RegenerateJoinCodeFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [formState, formAction, isPending] = useActionState(
    async (prevState: RegenerateJoinCodeState, formData: FormData) => {
      const result = await regenerateClassJoinCode(prevState, formData);
      // The page re-renders with the new code; close the confirmation
      if (result.success) setIsOpen(false);
      return result;
    },
    {},
  );
  return (
    <>
      <Button type="button" onClick={() => setIsOpen(true)}>
        Regenerate code
      </Button>
      <Dialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        className="relative z-50"
      >
        <DialogBackdrop className="fixed inset-0 bg-black/50" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <DialogPanel className="w-full max-w-lg rounded border bg-white p-4 text-black">
            <DialogTitle>Regenerate join code?</DialogTitle>
            <Description>
              The current code will stop working. Enrolled students stay
              enrolled.
            </Description>
            <form action={formAction}>
              <input type="hidden" name="classId" value={classId} />
              {formState.message ? (
                <p role="alert">{formState.message}</p>
              ) : null}
              <Button type="button" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Regenerating..." : "Regenerate"}
              </Button>
            </form>
          </DialogPanel>
        </div>
      </Dialog>
    </>
  );
}
