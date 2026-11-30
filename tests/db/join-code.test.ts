import { describe, it, expect } from "vitest";
import { generateJoinCode } from "@/lib/db/util/join-code";
import { joinCodeInput } from "@/lib/db/util/join-code";

// Uppercase only, without the look-alikes O/0 and I/L/1
const joinCodePattern = /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$/;

describe("generateJoinCode", () => {
  it("only produces 6-character codes from the unambiguous uppercase alphabet", () => {
    for (let i = 0; i < 1000; i++) {
      expect(generateJoinCode()).toMatch(joinCodePattern);
    }
  });

  it("produces distinct codes", () => {
    const codes = new Set(Array.from({ length: 1000 }, generateJoinCode));
    expect(codes.size).toBeGreaterThan(990);
  });

  it("produces codes its own input validation accepts", () => {
    for (let i = 0; i < 100; i++) {
      const code = generateJoinCode();
      expect(joinCodeInput.parse(code)).toBe(code);
    }
  });
});

describe("joinCodeInput", () => {
  it.each([
    ["ABC234", "ABC234"],
    ["abc234", "ABC234"],
    ["  aBc234 \n", "ABC234"],
  ])("normalizes %j to %j", (input, expected) => {
    expect(joinCodeInput.parse(input)).toBe(expected);
  });

  it.each([
    ["empty", ""],
    ["blank", "   "],
    ["too short", "ABC23"],
    ["too long", "ABC2345"],
    ["containing O", "ABCO23"],
    ["containing 0", "ABC023"],
    ["containing I", "ABCI23"],
    ["containing L", "ABCL23"],
    ["containing 1", "ABC123"],
    ["containing punctuation", "ABC-23"],
  ])("rejects a code that is %s", (_, input) => {
    expect(joinCodeInput.safeParse(input).success).toBe(false);
  });
});
