import * as z from "zod";
import { joinCodeAlphabet, joinCodeLength } from "@/lib/db/schema/constants";
import { randomInt } from "crypto";
import { getUniqueViolation } from "./util";

export const invalidJoinCodeMessage = `Join codes are ${joinCodeLength} letters and numbers`;

const joinCodePattern = new RegExp(
  `^[${joinCodeAlphabet}]{${joinCodeLength}}$`,
);

/**
 * Validates a join code typed by a student. Surrounding whitespace is trimmed and the code is
 * uppercased first, so codes can be entered in any case.
 * Parses to the normalized code that's stored in classesTable.joinCode.
 */
export const joinCodeInput = z
  .string()
  .trim()
  .toUpperCase()
  .regex(joinCodePattern, invalidJoinCodeMessage);

// Random class join code; randomInt is crypto-secure and unbiased, so codes aren't guessable

export function generateJoinCode() {
  let code = "";
  for (let i = 0; i < joinCodeLength; i++) {
    code += joinCodeAlphabet[randomInt(joinCodeAlphabet.length)];
  }
  return code;
}

export const maxJoinCodeAttempts = 5;
/**
 * Runs a query that writes a freshly generated join code, retrying when the code collides with an existing one
 * @param attempt - writes a new code each time it's called. A failed statement aborts a whole transaction, so each
 * call should run its own transaction
 * @returns the first successful attempt's result. Any other error, or a collision on the last attempt, is rethrown
 */

export async function withJoinCodeRetry<T>(
  attempt: () => Promise<T>,
): Promise<T> {
  for (let attemptNumber = 1; ; attemptNumber++) {
    try {
      return await attempt();
    } catch (err) {
      const joinCodeTaken =
        getUniqueViolation(err)?.constraint === "classes_joinCode_unique";
      if (!joinCodeTaken || attemptNumber >= maxJoinCodeAttempts) throw err;
    }
  }
}
