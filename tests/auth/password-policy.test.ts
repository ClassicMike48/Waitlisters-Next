import { describe, it, expect } from "vitest";
import {
  passwordMaxLength,
  passwordMinLength,
  passwordRegexStrict,
} from "@/lib/auth/constants";

// Server side: Zod in emailSignUp compiles the pattern with no flags
const server = new RegExp(passwordRegexStrict);
// Client side: browsers compile an <input pattern> as ^(?:pattern)$ with the v flag
const browser = new RegExp(`^(?:${passwordRegexStrict})$`, "v");

const specialChars = [..."!@#$%^&*-+=?.,/\\|~`'\"()[]{}<>_:"];

// "Pa1!" covers every required character class; pad with "a" to reach a given length
const passwordOfLength = (length: number) => "Pa1!".padEnd(length, "a");

it("compiles under both server and browser (v flag) semantics", () => {
  expect(() => new RegExp(passwordRegexStrict)).not.toThrow();
  expect(() => new RegExp(`^(?:${passwordRegexStrict})$`, "v")).not.toThrow();
});

describe.each([
  ["server", server],
  ["browser", browser],
])("%s pattern", (_, regex) => {
  describe("accepts", () => {
    it.each([
      ["exactly min length", passwordOfLength(passwordMinLength)],
      ["exactly max length", passwordOfLength(passwordMaxLength)],
      ["_ as the only special char", "Passw0rd_"],
      [": as the only special char", "Passw0rd:"],
      ["required chars in any order", "!1aAaaaa"],
    ])("%s", (_, password) => {
      expect(regex.test(password)).toBe(true);
    });

    it.each(specialChars)("%s as the special char", (char) => {
      expect(regex.test(`Passw0rd${char}`)).toBe(true);
    });
  });

  describe("rejects", () => {
    it.each([
      ["empty string", ""],
      ["one under min length", passwordOfLength(passwordMinLength - 1)],
      ["one over max length", passwordOfLength(passwordMaxLength + 1)],
      ["no uppercase letter", "passw0rd!"],
      ["no lowercase letter", "PASSW0RD!"],
      ["no digit", "Password!"],
      ["no special char", "Passw0rdX"],
      ["space in the middle", "Pass w0rd!"],
      ["leading space", " Passw0rd!"],
      ["trailing space", "Passw0rd! "],
      ["tab", "Passw0rd!\t1"],
      ["newline", "Passw0rd!\nX"],
      ["space as the only non-alphanumeric char", "Passw0rd 1"],
    ])("%s", (_, password) => {
      expect(regex.test(password)).toBe(false);
    });
  });
});
