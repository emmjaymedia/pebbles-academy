ALTER TYPE "public"."question_type" ADD VALUE 'tap';--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "image" text;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "peek_seconds" integer;