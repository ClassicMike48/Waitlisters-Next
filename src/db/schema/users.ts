import {
  integer,
  pgTable,
  varchar,
  timestamp,
  primaryKey,
  pgEnum,
} from "drizzle-orm/pg-core";

export type NewUser = typeof usersTable.$inferInsert;
export type User = typeof usersTable.$inferSelect;
export const usersTable = pgTable("users", {
  id: integer().primaryKey().generatedAlwaysAsIdentity({ startWith: 100 }),
  firstName: varchar({ length: 255 }).notNull(),
  lastName: varchar({ length: 255 }).notNull(),
  age: integer().notNull(),
  email: varchar({ length: 255 }).notNull().unique(),
  username: varchar({ length: 50 }).notNull().unique(),
  hashed_password: varchar({ length: 255 }).notNull(), //TODO use argon2
  createdAt: timestamp().notNull().defaultNow(),
  updatedAt: timestamp()
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type NewInstructor = typeof instructorTable.$inferInsert;
export type Instructor = typeof instructorTable.$inferSelect;
export const instructorTable = pgTable("instructors", {
  userId: integer()
    .primaryKey()
    .references(() => usersTable.id, { onDelete: "cascade" }), //An instructor is exactly one user
  createdAt: timestamp().notNull().defaultNow(),
  updatedAt: timestamp()
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type NewStudent = typeof studentsTable.$inferInsert;
export type Student = typeof studentsTable.$inferSelect;
export const studentsTable = pgTable("students", {
  userId: integer()
    .primaryKey()
    .references(() => usersTable.id, { onDelete: "cascade" }), //A student is exactly one user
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
    instructorId: integer().references(() => instructorTable.userId, {
      onDelete: "cascade",
    }).notNull(),
    classId: integer().references(() => classesTable.id, {
      onDelete: "cascade",
    }).notNull(),
    instructorRole: instructorLevel().notNull(),
  },
  (table) => [primaryKey({ columns: [table.instructorId, table.classId] })],
);

export const studentsToClasses = pgTable(
  "students_classes",
  {
    studentId: integer().references(() => studentsTable.userId, {
      onDelete: "cascade",
    }).notNull(),
    classId: integer().references(() => classesTable.id, {
      onDelete: "cascade",
    }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.studentId, table.classId] })],
);
