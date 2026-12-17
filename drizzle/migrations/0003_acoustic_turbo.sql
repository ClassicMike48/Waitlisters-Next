ALTER TABLE "instructors" ADD CONSTRAINT "instructors_username_unique" UNIQUE("username");--> statement-breakpoint
ALTER TABLE "students" ADD CONSTRAINT "students_username_unique" UNIQUE("username");