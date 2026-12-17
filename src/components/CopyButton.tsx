"use client";
import { useEffect, useRef, useState } from "react";
import { Button } from "@headlessui/react";

const feedbackDurationMs = 2000;

interface CopyButtonProps {
  text: string;
  // Visible button text; it's also the accessible name, so make it say what gets copied
  children: React.ReactNode;
}
export default function CopyButton({ text, children }: CopyButtonProps) {
  const [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastMessage = useRef("");

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    let next: string;
    try {
      // Missing outside secure contexts and rejected when permission is denied; both report a failure
      await navigator.clipboard.writeText(text);
      next = "Copied";
    } catch {
      next = "Copy failed";
    }
    // VoiceOver skips a message identical to the previous one; a no-break space makes it differ without being read
    if (next === lastMessage.current) next += " ";
    lastMessage.current = next;
    // Repeat clicks restart the feedback rather than stacking timers. The button is never disabled: copying is
    // idempotent, and disabling would drop keyboard focus
    clearTimeout(timer.current);
    setMessage(next);
    timer.current = setTimeout(() => setMessage(""), feedbackDurationMs);
  }

  return (
    <span className="inline-flex items-center gap-2">
      <Button type="button" onClick={copy} className="min-h-6 min-w-6">
        {children}
      </Button>
      {/* The live region sits outside the button (a button's children aren't reliably announced) and is hidden with
          opacity, not display/visibility, so it stays in the accessibility tree */}
      <span
        role="status"
        className={`transition-opacity ${message ? "opacity-100" : "opacity-0"}`}
      >
        {message}
      </span>
    </span>
  );
}
