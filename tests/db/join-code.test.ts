import { describe, it, expect } from "vitest";
import { generateJoinCode } from "@/lib/db/util/util";

describe("generateJoinCode", () => {
  it("only produces 6-character alphanumeric codes", () => {
    for (let i = 0; i < 1000; i++) {
      expect(generateJoinCode()).toMatch(/^[A-Za-z0-9]{6}$/);
    }
  });

  it("produces distinct codes", () => {
    const codes = new Set(Array.from({ length: 1000 }, generateJoinCode));
    expect(codes.size).toBeGreaterThan(990);
  });
});
