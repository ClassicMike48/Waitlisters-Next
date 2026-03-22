CREATE TYPE "public"."instructorRole" AS ENUM('main', 'co-instructor', 'TA');--> statement-breakpoint
CREATE TABLE "classes" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "classes_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 100 CACHE 1),
	"name" varchar(255) NOT NULL,
	"description" varchar(500),
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updateAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "classes_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "instructors" (
	"userId" integer PRIMARY KEY NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updateAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "instructors_classes" (
	"instructorId" integer,
	"classId" integer,
	"instructorRole" "instructorRole" NOT NULL,
	CONSTRAINT "instructors_classes_instructorId_classId_pk" PRIMARY KEY("instructorId","classId")
);
--> statement-breakpoint
CREATE TABLE "students" (
	"userId" integer PRIMARY KEY NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updateAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "students_classes" (
	"studentId" integer,
	"classId" integer,
	CONSTRAINT "students_classes_studentId_classId_pk" PRIMARY KEY("studentId","classId")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "users_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 100 CACHE 1),
	"firstName" varchar(255) NOT NULL,
	"lastName" varchar(255) NOT NULL,
	"age" integer NOT NULL,
	"email" varchar(255) NOT NULL,
	"username" varchar(50),
	"hashed_password" varchar(255),
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updateAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "instructors" ADD CONSTRAINT "instructors_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "instructors_classes" ADD CONSTRAINT "instructors_classes_instructorId_instructors_userId_fk" FOREIGN KEY ("instructorId") REFERENCES "public"."instructors"("userId") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "instructors_classes" ADD CONSTRAINT "instructors_classes_classId_classes_id_fk" FOREIGN KEY ("classId") REFERENCES "public"."classes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "students" ADD CONSTRAINT "students_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "students_classes" ADD CONSTRAINT "students_classes_studentId_students_userId_fk" FOREIGN KEY ("studentId") REFERENCES "public"."students"("userId") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "students_classes" ADD CONSTRAINT "students_classes_classId_classes_id_fk" FOREIGN KEY ("classId") REFERENCES "public"."classes"("id") ON DELETE cascade ON UPDATE no action;