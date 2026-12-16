import {
  integer,
  text,
  pgTable,
  varchar,
  timestamp,
  primaryKey,
  pgEnum,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { user } from "../../auth/auth-schema";
import {
  classDescriptionMaxLength,
  classNameMaxLength,
  bioMaxLength,
  usernameMaxLength,
  joinCodeLength,
  classNameUniqueConstraint,
} from "./constants";
import { generateJoinCode } from "@/lib/db/util/join-code";

export type NewInstructor = typeof instructorTable.$inferInsert;
export type Instructor = typeof instructorTable.$inferSelect;
export const instructorTable = pgTable("instructors", {
  userId: text() // must match better-auth's text user.id
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }), //An instructor is exactly one user
  username: varchar({ length: usernameMaxLength }).notNull().unique(), //Instructors should be allowed to use a different name than the name associated with their account
  bio: varchar({ length: bioMaxLength }),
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
  username: varchar({ length: usernameMaxLength }).notNull().unique(), //Students should be allowed to use a different name than the name associated with their account
  bio: varchar({ length: bioMaxLength }),
  createdAt: timestamp().notNull().defaultNow(),
  updatedAt: timestamp()
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type NewClass = typeof classesTable.$inferInsert;
export type Class = typeof classesTable.$inferSelect;
export const classesTable = pgTable(
  "classes",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity({ startWith: 100 }),
    // Every class has exactly one main instructor, set at creation and never changed.
    // Deleting the instructor deletes the classes they own
    mainInstructorId: text()
      .notNull()
      .references(() => instructorTable.userId, { onDelete: "cascade" }),
    name: varchar({ length: classNameMaxLength }).notNull(),
    description: varchar({ length: classDescriptionMaxLength }),
    joinCode: varchar({ length: joinCodeLength }) //Students join a class by entering this code
      .notNull()
      .unique()
      .$defaultFn(generateJoinCode),
    createdAt: timestamp().notNull().defaultNow(),
    updatedAt: timestamp()
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    // An instructor can't be the main instructor of two classes with the same name (compared case-insensitively).
    // Different instructors can use the same name: the join code is what identifies a class to students
    uniqueIndex(classNameUniqueConstraint).on(
      table.mainInstructorId,
      sql`lower(${table.name})`,
    ),
  ],
);

//Joining tables
// The main instructor is classes.mainInstructorId, so "main" isn't a staff role
export const staffRole = pgEnum("staffRole", ["co-instructor", "TA"]); //helper for class level permissions
// Co-instructors and TAs of a class. A class's main instructor must not also have a class_staff row for that class;
// the database doesn't enforce this, so any action that adds staff must reject the main instructor
export const classStaffTable = pgTable(
  "class_staff",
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
    role: staffRole().notNull(),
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
