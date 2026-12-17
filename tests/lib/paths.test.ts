import { describe, it, expect } from "vitest";
import { parseClassId } from "@/lib/paths";
import { pgIntegerMax } from "@/lib/db/schema/constants";

describe("parseClassId", () => {
  it.each([
    ["1", 1],
    ["42", 42],
    [String(pgIntegerMax), pgIntegerMax],
  ])("parses %j", (segment, expected) => {
    expect(parseClassId(segment)).toBe(expected);
  });

  it.each([
    "",
    "0",
    "007",
    "-5",
    "1.5",
    "1e3",
    " 1",
    "abc",
    String(pgIntegerMax + 1),
    "3000000000",
    "99999999999999999999",
  ])("rejects %j", (segment) => {
    expect(parseClassId(segment)).toBeUndefined();
  });
});
