CREATE TABLE "forgotPassword" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "forgotPassword" ADD CONSTRAINT "forgotpassword_user_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "forgotpassword_user_id_idx" ON "forgotPassword" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "forgotpassword_id_idx" ON "forgotPassword" USING btree ("id");