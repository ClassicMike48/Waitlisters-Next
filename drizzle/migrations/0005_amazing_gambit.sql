ALTER TABLE "classes" ADD COLUMN "join_code" varchar(6) NOT NULL;--> statement-breakpoint
ALTER TABLE "classes" ADD CONSTRAINT "classes_joinCode_unique" UNIQUE("join_code");