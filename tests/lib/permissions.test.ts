import { describe, it, expect } from "vitest";
import { canManageJoinCode } from "@/lib/permissions";

describe("canManageJoinCode", () => {
  it("allows the main instructor", () => {
    expect(canManageJoinCode("main")).toBe(true);
  });

  it.each(["co-instructor", "TA"] as const)("denies a %s", (role) => {
    expect(canManageJoinCode(role)).toBe(false);
  });

  it("denies someone with no role in the class", () => {
    expect(canManageJoinCode(undefined)).toBe(false);
  });
});
