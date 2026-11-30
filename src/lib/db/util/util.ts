import { randomInt } from "node:crypto";
import {
  joinCodeAlphabet,
  joinCodeLength,
} from "../schema/constants";

//Returns:  {} <= Result <= source
export function pick<T extends object, K extends keyof T>(
  source: T,
  keep: K[],
): Pick<T, K> {
  const result: Partial<Pick<T, K>> = {};
  //Iterate through list and select only desired keys.
  for (const key of keep) {
    result[key] = source[key];
  }
  return result as Pick<T, K>;
}

// Postgres unique_violation; drizzle wraps the driver error, so it's found on err.cause
export function getUniqueViolation(err: unknown) {
  const cause = err instanceof Error ? err.cause : undefined;
  if (
    cause &&
    typeof cause === "object" &&
    "code" in cause &&
    cause.code === "23505"
  ) {
    return {
      constraint: (cause as { constraint_name?: string }).constraint_name,
    };
  }
  return undefined;
}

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
