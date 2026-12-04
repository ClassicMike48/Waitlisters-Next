// A Postgres unique_violation (23505) as drizzle throws it: the driver error is wrapped and found on err.cause
export function uniqueViolation(constraintName: string) {
  return new Error("Failed query", {
    cause: { code: "23505", constraint_name: constraintName },
  });
}
