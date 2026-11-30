// Aggregate tables into a schema object
// To add tables to the schema, export the tables from this file.
import * as authSchema from "../../auth/auth-schema";
import * as userSchema from "./users";
export type * as schemaTypes from "./users";

export const schema = {
  ...authSchema,
  ...userSchema,
};
