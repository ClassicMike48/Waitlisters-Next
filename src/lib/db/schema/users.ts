import {
  integer,
  text,
  pgTable,
  varchar,
  timestamp,
  primaryKey,
  pgEnum,
} from "drizzle-orm/pg-core";
import { user } from "./auth/auth-schema";

export type NewInstructor = typeof instructorTable.$inferInsert;
export type Instructor = typeof instructorTable.$inferSelect;
export const instructorTable = pgTable("instructors", {
  userId: text() // must match better-auth's text user.id
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }), //An instructor is exactly one user
  username: text().notNull().unique(), //Instructors should be allowed to use a different name than the name associated with their account
  bio: text(), 
  createdAt: timestamp().notNull().defaultNow(),
  updatedAt: timestamp()
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type NewStudent = typeof studentsTable.$inferInsert;
export type Student = typeof studentsTable.$inferSelect;
export const studentsTable = pgTable("students", {
  userId: text() // must match better-auth's text user.id
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }), //A student is exactly one user
  username: text().notNull().unique(), //Students should be allowed to use a different name than the name associated with their account
  bio: text(), 
  createdAt: timestamp().notNull().defaultNow(),
  updatedAt: timestamp()
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type NewClass = typeof classesTable.$inferInsert;
export type Class = typeof classesTable.$inferSelect;
export const classesTable = pgTable("classes", {
  id: integer().primaryKey().generatedAlwaysAsIdentity({ startWith: 100 }),
  name: varchar({ length: 255 }).notNull().unique(),
  description: varchar({ length: 500 }),
  createdAt: timestamp().notNull().defaultNow(),
  updatedAt: timestamp()
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

//Joining tables
export const instructorLevel = pgEnum("instructorRole", [
  "main",
  "co-instructor",
  "TA",
]); //helper for class level permissions
export const instructorsToClasses = pgTable(
  "instructors_classes",
  {
    instructorId: text()
      .references(() => instructorTable.userId, {
        onDelete: "cascade",
      })
      .notNull(),
    classId: integer()
      .references(() => classesTable.id, {
        onDelete: "cascade",
      })
      .notNull(),
    instructorRole: instructorLevel().notNull(),
  },
  (table) => [primaryKey({ columns: [table.instructorId, table.classId] })],
);

export const studentsToClasses = pgTable(
  "students_classes",
  {
    studentId: text()
      .references(() => studentsTable.userId, {
        onDelete: "cascade",
      })
      .notNull(),
    classId: integer()
      .references(() => classesTable.id, {
        onDelete: "cascade",
      })
      .notNull(),
  },
  (table) => [primaryKey({ columns: [table.studentId, table.classId] })],
);
