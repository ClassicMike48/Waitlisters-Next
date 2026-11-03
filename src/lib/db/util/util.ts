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
