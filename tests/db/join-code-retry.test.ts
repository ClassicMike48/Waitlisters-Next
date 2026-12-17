import { describe, it, expect } from "vitest";
import { uniqueViolation } from "./helpers";
import {
  withJoinCodeRetry,
  maxJoinCodeAttempts,
} from "@/lib/db/util/join-code";
import { classNameUniqueConstraint } from "@/lib/db/schema/constants";

// No mocks: the retry helper only needs a function that fails or succeeds
// Fails with the given errors in order, then resolves to "ok"
function failingWith(...errors: Error[]) {
  let calls = 0;
  const attempt = async () => {
    const err = errors[calls++];
    if (err) throw err;
    return "ok";
  };
  return { attempt, calls: () => calls };
}

describe("withJoinCodeRetry", () => {
  it("returns the first successful attempt", async () => {
    const { attempt, calls } = failingWith();

    await expect(withJoinCodeRetry(attempt)).resolves.toBe("ok");
    expect(calls()).toBe(1);
  });

  it("retries after a join code collision", async () => {
    const { attempt, calls } = failingWith(
      uniqueViolation("classes_joinCode_unique"),
      uniqueViolation("classes_joinCode_unique"),
    );

    await expect(withJoinCodeRetry(attempt)).resolves.toBe("ok");
    expect(calls()).toBe(3);
  });

  it("gives up after maxJoinCodeAttempts collisions", async () => {
    const err = uniqueViolation("classes_joinCode_unique");
    const { attempt, calls } = failingWith(
      ...Array<Error>(maxJoinCodeAttempts).fill(err),
    );

    await expect(withJoinCodeRetry(attempt)).rejects.toBe(err);
    expect(calls()).toBe(maxJoinCodeAttempts);
  });

  it.each([
    ["another unique violation", uniqueViolation(classNameUniqueConstraint)],
    ["an unexpected error", new Error("connection lost")],
  ])("rethrows %s without retrying", async (_, err) => {
    const { attempt, calls } = failingWith(err);

    await expect(withJoinCodeRetry(attempt)).rejects.toBe(err);
    expect(calls()).toBe(1);
  });
});
