ALTER TABLE "forgotPassword" ADD COLUMN "token" varchar(64) NOT NULL;--> statement-breakpoint
ALTER TABLE "forgotPassword" ADD COLUMN "expires_at" timestamp NOT NULL;