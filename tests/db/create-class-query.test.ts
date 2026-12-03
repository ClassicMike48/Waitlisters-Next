import { describe, it, expect, vi, beforeEach } from "vitest";
import { db } from "@/lib/db";
import { createClassForInstructor } from "@/lib/db/query/classes";
import { maxJoinCodeAttempts } from "@/lib/db/util/join-code";

// Factory mock: the real db client is never loaded, so no DB is needed
vi.mock("@/lib/db", () => ({ db: { transaction: vi.fn() } }));

const transaction = vi.mocked(db.transaction);
const USER_ID = "user-123";
const NEW_CLASS = { name: "CS 101", description: null };
const CREATED = { id: 100, ...NEW_CLASS, joinCode: "AB3DE9" };

function uniqueViolation(constraint_name: string) {
  return new Error("Failed query", {
    cause: { code: "23505", constraint_name },
  });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("createClassForInstructor", () => {
  it("retries with a new transaction after a join code collision", async () => {
    transaction
      .mockRejectedValueOnce(uniqueViolation("classes_joinCode_unique"))
      .mockResolvedValueOnce(CREATED);

    await expect(createClassForInstructor(USER_ID, NEW_CLASS)).resolves.toBe(
      CREATED,
    );
    expect(transaction).toHaveBeenCalledTimes(2);
  });

  it("gives up after repeated join code collisions", async () => {
    const err = uniqueViolation("classes_joinCode_unique");
    transaction.mockRejectedValue(err);

    await expect(createClassForInstructor(USER_ID, NEW_CLASS)).rejects.toBe(
      err,
    );
    expect(transaction).toHaveBeenCalledTimes(maxJoinCodeAttempts);
  });

  it("rethrows a taken class name without retrying", async () => {
    const err = uniqueViolation("classes_name_unique");
    transaction.mockRejectedValue(err);

    await expect(createClassForInstructor(USER_ID, NEW_CLASS)).rejects.toBe(
      err,
    );
    expect(transaction).toHaveBeenCalledTimes(1);
  });
});
