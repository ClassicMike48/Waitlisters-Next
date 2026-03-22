ALTER TABLE "classes" RENAME COLUMN "createdAt" TO "created_at";--> statement-breakpoint
ALTER TABLE "classes" RENAME COLUMN "updateAt" TO "updated_at";--> statement-breakpoint
ALTER TABLE "instructors" RENAME COLUMN "userId" TO "user_id";--> statement-breakpoint
ALTER TABLE "instructors" RENAME COLUMN "createdAt" TO "created_at";--> statement-breakpoint
ALTER TABLE "instructors" RENAME COLUMN "updateAt" TO "updated_at";--> statement-breakpoint
ALTER TABLE "instructors_classes" RENAME COLUMN "instructorId" TO "instructor_id";--> statement-breakpoint
ALTER TABLE "instructors_classes" RENAME COLUMN "classId" TO "class_id";--> statement-breakpoint
ALTER TABLE "instructors_classes" RENAME COLUMN "instructorRole" TO "instructor_role";--> statement-breakpoint
ALTER TABLE "students" RENAME COLUMN "userId" TO "user_id";--> statement-breakpoint
ALTER TABLE "students" RENAME COLUMN "createdAt" TO "created_at";--> statement-breakpoint
ALTER TABLE "students" RENAME COLUMN "updateAt" TO "updated_at";--> statement-breakpoint
ALTER TABLE "students_classes" RENAME COLUMN "studentId" TO "student_id";--> statement-breakpoint
ALTER TABLE "students_classes" RENAME COLUMN "classId" TO "class_id";--> statement-breakpoint
ALTER TABLE "users" RENAME COLUMN "firstName" TO "first_name";--> statement-breakpoint
ALTER TABLE "users" RENAME COLUMN "lastName" TO "last_name";--> statement-breakpoint
ALTER TABLE "users" RENAME COLUMN "createdAt" TO "created_at";--> statement-breakpoint
ALTER TABLE "users" RENAME COLUMN "updateAt" TO "updated_at";--> statement-breakpoint
ALTER TABLE "instructors" DROP CONSTRAINT "instructors_userId_users_id_fk";
--> statement-breakpoint
ALTER TABLE "instructors_classes" DROP CONSTRAINT "instructors_classes_instructorId_instructors_userId_fk";
--> statement-breakpoint
ALTER TABLE "instructors_classes" DROP CONSTRAINT "instructors_classes_classId_classes_id_fk";
--> statement-breakpoint
ALTER TABLE "students" DROP CONSTRAINT "students_userId_users_id_fk";
--> statement-breakpoint
ALTER TABLE "students_classes" DROP CONSTRAINT "students_classes_studentId_students_userId_fk";
--> statement-breakpoint
ALTER TABLE "students_classes" DROP CONSTRAINT "students_classes_classId_classes_id_fk";
--> statement-breakpoint
ALTER TABLE "instructors_classes" DROP CONSTRAINT "instructors_classes_instructorId_classId_pk";--> statement-breakpoint
ALTER TABLE "students_classes" DROP CONSTRAINT "students_classes_studentId_classId_pk";--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "username" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "hashed_password" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "instructors_classes" ADD CONSTRAINT "instructors_classes_instructor_id_class_id_pk" PRIMARY KEY("instructor_id","class_id");--> statement-breakpoint
ALTER TABLE "students_classes" ADD CONSTRAINT "students_classes_student_id_class_id_pk" PRIMARY KEY("student_id","class_id");--> statement-breakpoint
ALTER TABLE "instructors" ADD CONSTRAINT "instructors_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "instructors_classes" ADD CONSTRAINT "instructors_classes_instructor_id_instructors_user_id_fk" FOREIGN KEY ("instructor_id") REFERENCES "public"."instructors"("user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "instructors_classes" ADD CONSTRAINT "instructors_classes_class_id_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "students" ADD CONSTRAINT "students_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "students_classes" ADD CONSTRAINT "students_classes_student_id_students_user_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "students_classes" ADD CONSTRAINT "students_classes_class_id_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_username_unique" UNIQUE("username");