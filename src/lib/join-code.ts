import * as z from "zod";
import { joinCodeAlphabet, joinCodeLength } from "@/lib/db/schema/constants";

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
