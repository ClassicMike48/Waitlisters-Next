CREATE TYPE "public"."staffRole" AS ENUM('co-instructor', 'TA');--> statement-breakpoint
CREATE TABLE "class_staff" (
	"instructor_id" text NOT NULL,
	"class_id" integer NOT NULL,
	"role" "staffRole" NOT NULL,
	CONSTRAINT "class_staff_instructor_id_class_id_pk" PRIMARY KEY("instructor_id","class_id")
);
--> statement-breakpoint
ALTER TABLE "instructors_classes" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "instructors_classes" CASCADE;--> statement-breakpoint
ALTER TABLE "classes" DROP CONSTRAINT "classes_name_unique";--> statement-breakpoint
ALTER TABLE "classes" ADD COLUMN "main_instructor_id" text NOT NULL;--> statement-breakpoint
ALTER TABLE "class_staff" ADD CONSTRAINT "class_staff_instructor_id_instructors_user_id_fk" FOREIGN KEY ("instructor_id") REFERENCES "public"."instructors"("user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "class_staff" ADD CONSTRAINT "class_staff_class_id_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "classes" ADD CONSTRAINT "classes_main_instructor_id_instructors_user_id_fk" FOREIGN KEY ("main_instructor_id") REFERENCES "public"."instructors"("user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "classes_mainInstructorId_lowerName_unique" ON "classes" USING btree ("main_instructor_id",lower("name"));--> statement-breakpoint
DROP TYPE "public"."instructorRole";