CREATE TABLE "about_content" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"page_title" text NOT NULL,
	"page_subtitle" text NOT NULL,
	"intro_heading" text NOT NULL,
	"intro_body" text NOT NULL,
	"intro_image_url" text DEFAULT '' NOT NULL,
	"intro_image_public_id" text DEFAULT '' NOT NULL,
	"vision_heading" text NOT NULL,
	"vision_body" text NOT NULL,
	"mission_heading" text NOT NULL,
	"mission_body" text NOT NULL,
	"seo_title" text DEFAULT '' NOT NULL,
	"seo_description" text DEFAULT '' NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "admin_users" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"name" text DEFAULT 'Administrator' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "admin_users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "contact_content" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"page_title" text NOT NULL,
	"page_subtitle" text NOT NULL,
	"office_hours" text NOT NULL,
	"form_heading" text NOT NULL,
	"form_subheading" text NOT NULL,
	"seo_title" text DEFAULT '' NOT NULL,
	"seo_description" text DEFAULT '' NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "content_version" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "courses" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"slug" text NOT NULL,
	"duration" text NOT NULL,
	"eligibility" text NOT NULL,
	"short_description" text NOT NULL,
	"full_description" text DEFAULT '' NOT NULL,
	"image_url" text DEFAULT '' NOT NULL,
	"image_public_id" text DEFAULT '' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_published" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "courses_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "enquiries" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"phone" text NOT NULL,
	"email" text NOT NULL,
	"course" text DEFAULT '' NOT NULL,
	"message" text NOT NULL,
	"status" text DEFAULT 'new' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "gallery_albums" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"slug" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"cover_url" text DEFAULT '' NOT NULL,
	"cover_public_id" text DEFAULT '' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_published" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "gallery_albums_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "gallery_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"album_id" integer,
	"media_type" text NOT NULL,
	"title" text NOT NULL,
	"caption" text DEFAULT '' NOT NULL,
	"category" text DEFAULT 'Campus' NOT NULL,
	"url" text NOT NULL,
	"public_id" text DEFAULT '' NOT NULL,
	"resource_type" text DEFAULT 'image' NOT NULL,
	"format" text DEFAULT '' NOT NULL,
	"bytes" integer DEFAULT 0 NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_published" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "hero_slides" (
	"id" serial PRIMARY KEY NOT NULL,
	"heading" text NOT NULL,
	"subheading" text NOT NULL,
	"image_url" text NOT NULL,
	"image_public_id" text DEFAULT '' NOT NULL,
	"primary_cta_label" text DEFAULT '' NOT NULL,
	"primary_cta_link" text DEFAULT '' NOT NULL,
	"secondary_cta_label" text DEFAULT '' NOT NULL,
	"secondary_cta_link" text DEFAULT '' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_published" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "home_config" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"welcome_badge" text NOT NULL,
	"welcome_heading" text NOT NULL,
	"welcome_body" text NOT NULL,
	"welcome_image_url" text DEFAULT '' NOT NULL,
	"welcome_image_public_id" text DEFAULT '' NOT NULL,
	"welcome_cta_label" text NOT NULL,
	"welcome_cta_link" text NOT NULL,
	"courses_heading" text NOT NULL,
	"courses_subheading" text NOT NULL,
	"why_choose_heading" text NOT NULL,
	"why_choose_subheading" text NOT NULL,
	"facilities_heading" text NOT NULL,
	"facilities_subheading" text NOT NULL,
	"notices_heading" text NOT NULL,
	"notices_subheading" text NOT NULL,
	"gallery_heading" text NOT NULL,
	"gallery_subheading" text NOT NULL,
	"cta_heading" text NOT NULL,
	"cta_subheading" text NOT NULL,
	"cta_button_label" text NOT NULL,
	"cta_button_link" text NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "home_highlights" (
	"id" serial PRIMARY KEY NOT NULL,
	"section_type" text NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"icon_name" text DEFAULT 'Scale' NOT NULL,
	"image_url" text DEFAULT '' NOT NULL,
	"image_public_id" text DEFAULT '' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_published" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "leadership_messages" (
	"id" serial PRIMARY KEY NOT NULL,
	"role_key" text NOT NULL,
	"name" text NOT NULL,
	"designation" text NOT NULL,
	"message" text NOT NULL,
	"photo_url" text DEFAULT '' NOT NULL,
	"photo_public_id" text DEFAULT '' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_published" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "leadership_messages_role_key_unique" UNIQUE("role_key")
);
--> statement-breakpoint
CREATE TABLE "notices" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"category" text DEFAULT 'General' NOT NULL,
	"summary" text NOT NULL,
	"content" text DEFAULT '' NOT NULL,
	"attachment_url" text DEFAULT '' NOT NULL,
	"attachment_public_id" text DEFAULT '' NOT NULL,
	"published_date" text NOT NULL,
	"is_pinned" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_published" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "site_settings" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"college_name" text NOT NULL,
	"tagline" text NOT NULL,
	"logo_url" text DEFAULT '' NOT NULL,
	"logo_public_id" text DEFAULT '' NOT NULL,
	"favicon_url" text DEFAULT '' NOT NULL,
	"favicon_public_id" text DEFAULT '' NOT NULL,
	"address" text NOT NULL,
	"phones" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"whatsapp_number" text NOT NULL,
	"email" text NOT NULL,
	"domain" text NOT NULL,
	"map_embed_url" text DEFAULT '' NOT NULL,
	"map_link_url" text DEFAULT '' NOT NULL,
	"footer_text" text NOT NULL,
	"copyright_text" text NOT NULL,
	"header_cta_label" text NOT NULL,
	"header_cta_link" text NOT NULL,
	"seo_title" text DEFAULT '' NOT NULL,
	"seo_description" text DEFAULT '' NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "social_links" (
	"id" serial PRIMARY KEY NOT NULL,
	"platform" text NOT NULL,
	"label" text NOT NULL,
	"url" text DEFAULT '' NOT NULL,
	"prefilled_message" text DEFAULT '' NOT NULL,
	"is_visible" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "social_links_platform_unique" UNIQUE("platform")
);
--> statement-breakpoint
ALTER TABLE "gallery_items" ADD CONSTRAINT "gallery_items_album_id_gallery_albums_id_fk" FOREIGN KEY ("album_id") REFERENCES "public"."gallery_albums"("id") ON DELETE set null ON UPDATE no action;