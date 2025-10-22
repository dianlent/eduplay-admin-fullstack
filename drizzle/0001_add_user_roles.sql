CREATE TYPE "user_role" AS ENUM('admin', 'teacher', 'student');
--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "role" "user_role" DEFAULT 'student' NOT NULL;