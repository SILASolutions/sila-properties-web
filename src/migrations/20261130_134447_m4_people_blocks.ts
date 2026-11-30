import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "payload"."enum_pages_blocks_partners_grid_header_layout" AS ENUM('split', 'stacked', 'wide', 'caption', 'none');
  CREATE TYPE "payload"."enum_pages_blocks_partners_grid_header_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum_pages_blocks_partners_grid_header_cta_style" AS ENUM('outline', 'clay', 'link');
  CREATE TYPE "payload"."enum_pages_blocks_partners_grid_section_theme" AS ENUM('limestone', 'ivory', 'burgundy');
  CREATE TYPE "payload"."enum_pages_blocks_partners_grid_section_spacing_top" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_partners_grid_section_spacing_bottom" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_partners_grid_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_partners_grid_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_partners_grid_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_founders_header_layout" AS ENUM('split', 'stacked', 'wide', 'caption', 'none');
  CREATE TYPE "payload"."enum_pages_blocks_founders_header_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum_pages_blocks_founders_header_cta_style" AS ENUM('outline', 'clay', 'link');
  CREATE TYPE "payload"."enum_pages_blocks_founders_section_theme" AS ENUM('limestone', 'ivory', 'burgundy');
  CREATE TYPE "payload"."enum_pages_blocks_founders_section_spacing_top" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_founders_section_spacing_bottom" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_founders_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_founders_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_founders_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_partners_grid_header_layout" AS ENUM('split', 'stacked', 'wide', 'caption', 'none');
  CREATE TYPE "payload"."enum__pages_v_blocks_partners_grid_header_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum__pages_v_blocks_partners_grid_header_cta_style" AS ENUM('outline', 'clay', 'link');
  CREATE TYPE "payload"."enum__pages_v_blocks_partners_grid_section_theme" AS ENUM('limestone', 'ivory', 'burgundy');
  CREATE TYPE "payload"."enum__pages_v_blocks_partners_grid_section_spacing_top" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_partners_grid_section_spacing_bottom" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_partners_grid_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_partners_grid_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_partners_grid_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_founders_header_layout" AS ENUM('split', 'stacked', 'wide', 'caption', 'none');
  CREATE TYPE "payload"."enum__pages_v_blocks_founders_header_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum__pages_v_blocks_founders_header_cta_style" AS ENUM('outline', 'clay', 'link');
  CREATE TYPE "payload"."enum__pages_v_blocks_founders_section_theme" AS ENUM('limestone', 'ivory', 'burgundy');
  CREATE TYPE "payload"."enum__pages_v_blocks_founders_section_spacing_top" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_founders_section_spacing_bottom" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_founders_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_founders_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_founders_section_motion" AS ENUM('inherit', 'off');
  CREATE TABLE "payload"."pages_blocks_partners_grid_partners" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"logo_id" integer
  );
  
  CREATE TABLE "payload"."pages_blocks_partners_grid_partners_locales" (
  	"discipline" varchar,
  	"project" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_partners_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_layout" "payload"."enum_pages_blocks_partners_grid_header_layout" DEFAULT 'stacked',
  	"header_compact_title" boolean,
  	"header_wide_title" boolean,
  	"header_title_width" numeric,
  	"header_cta_type" "payload"."enum_pages_blocks_partners_grid_header_cta_type" DEFAULT 'internal',
  	"header_cta_new_tab" boolean,
  	"header_cta_page_id" integer,
  	"header_cta_url" varchar,
  	"header_cta_anchor" varchar,
  	"header_cta_email" varchar,
  	"header_cta_tel" varchar,
  	"header_cta_file_id" integer,
  	"header_cta_division_id" integer,
  	"header_cta_style" "payload"."enum_pages_blocks_partners_grid_header_cta_style" DEFAULT 'outline',
  	"section_theme" "payload"."enum_pages_blocks_partners_grid_section_theme" DEFAULT 'ivory',
  	"section_spacing_top" "payload"."enum_pages_blocks_partners_grid_section_spacing_top" DEFAULT '160',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_partners_grid_section_spacing_bottom" DEFAULT '160',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_partners_grid_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_partners_grid_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_partners_grid_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_partners_grid_locales" (
  	"header_label" varchar,
  	"header_title" varchar,
  	"header_sub" varchar,
  	"header_lede" varchar,
  	"header_body" varchar,
  	"header_cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_founders" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"header_layout" "payload"."enum_pages_blocks_founders_header_layout" DEFAULT 'stacked',
  	"header_compact_title" boolean,
  	"header_wide_title" boolean,
  	"header_title_width" numeric,
  	"header_cta_type" "payload"."enum_pages_blocks_founders_header_cta_type" DEFAULT 'internal',
  	"header_cta_new_tab" boolean,
  	"header_cta_page_id" integer,
  	"header_cta_url" varchar,
  	"header_cta_anchor" varchar,
  	"header_cta_email" varchar,
  	"header_cta_tel" varchar,
  	"header_cta_file_id" integer,
  	"header_cta_division_id" integer,
  	"header_cta_style" "payload"."enum_pages_blocks_founders_header_cta_style" DEFAULT 'outline',
  	"section_theme" "payload"."enum_pages_blocks_founders_section_theme" DEFAULT 'burgundy',
  	"section_spacing_top" "payload"."enum_pages_blocks_founders_section_spacing_top" DEFAULT '160',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_founders_section_spacing_bottom" DEFAULT '160',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_founders_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_founders_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_founders_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_founders_locales" (
  	"header_label" varchar,
  	"header_title" varchar,
  	"header_sub" varchar,
  	"header_lede" varchar,
  	"header_body" varchar,
  	"header_cta_label" varchar,
  	"group" varchar DEFAULT 'Founders',
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_partners_grid_partners" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"logo_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_partners_grid_partners_locales" (
  	"discipline" varchar,
  	"project" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_partners_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_layout" "payload"."enum__pages_v_blocks_partners_grid_header_layout" DEFAULT 'stacked',
  	"header_compact_title" boolean,
  	"header_wide_title" boolean,
  	"header_title_width" numeric,
  	"header_cta_type" "payload"."enum__pages_v_blocks_partners_grid_header_cta_type" DEFAULT 'internal',
  	"header_cta_new_tab" boolean,
  	"header_cta_page_id" integer,
  	"header_cta_url" varchar,
  	"header_cta_anchor" varchar,
  	"header_cta_email" varchar,
  	"header_cta_tel" varchar,
  	"header_cta_file_id" integer,
  	"header_cta_division_id" integer,
  	"header_cta_style" "payload"."enum__pages_v_blocks_partners_grid_header_cta_style" DEFAULT 'outline',
  	"section_theme" "payload"."enum__pages_v_blocks_partners_grid_section_theme" DEFAULT 'ivory',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_partners_grid_section_spacing_top" DEFAULT '160',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_partners_grid_section_spacing_bottom" DEFAULT '160',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_partners_grid_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_partners_grid_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_partners_grid_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_partners_grid_locales" (
  	"header_label" varchar,
  	"header_title" varchar,
  	"header_sub" varchar,
  	"header_lede" varchar,
  	"header_body" varchar,
  	"header_cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_founders" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"header_layout" "payload"."enum__pages_v_blocks_founders_header_layout" DEFAULT 'stacked',
  	"header_compact_title" boolean,
  	"header_wide_title" boolean,
  	"header_title_width" numeric,
  	"header_cta_type" "payload"."enum__pages_v_blocks_founders_header_cta_type" DEFAULT 'internal',
  	"header_cta_new_tab" boolean,
  	"header_cta_page_id" integer,
  	"header_cta_url" varchar,
  	"header_cta_anchor" varchar,
  	"header_cta_email" varchar,
  	"header_cta_tel" varchar,
  	"header_cta_file_id" integer,
  	"header_cta_division_id" integer,
  	"header_cta_style" "payload"."enum__pages_v_blocks_founders_header_cta_style" DEFAULT 'outline',
  	"section_theme" "payload"."enum__pages_v_blocks_founders_section_theme" DEFAULT 'burgundy',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_founders_section_spacing_top" DEFAULT '160',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_founders_section_spacing_bottom" DEFAULT '160',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_founders_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_founders_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_founders_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_founders_locales" (
  	"header_label" varchar,
  	"header_title" varchar,
  	"header_sub" varchar,
  	"header_lede" varchar,
  	"header_body" varchar,
  	"header_cta_label" varchar,
  	"group" varchar DEFAULT 'Founders',
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "payload"."ui_strings_locales" ALTER COLUMN "people_previous" SET DEFAULT 'Previous team member';
  ALTER TABLE "payload"."ui_strings_locales" ALTER COLUMN "people_next" SET DEFAULT 'Next team member';
  ALTER TABLE "payload"."ui_strings_locales" ALTER COLUMN "people_slider" SET DEFAULT 'The Properties team, use the arrows or swipe to see everyone';
  ALTER TABLE "payload"."_ui_strings_v_locales" ALTER COLUMN "version_people_previous" SET DEFAULT 'Previous team member';
  ALTER TABLE "payload"."_ui_strings_v_locales" ALTER COLUMN "version_people_next" SET DEFAULT 'Next team member';
  ALTER TABLE "payload"."_ui_strings_v_locales" ALTER COLUMN "version_people_slider" SET DEFAULT 'The Properties team, use the arrows or swipe to see everyone';
  ALTER TABLE "payload"."pages_blocks_page_hero" ADD COLUMN "line" boolean DEFAULT false;
  ALTER TABLE "payload"."_pages_v_blocks_page_hero" ADD COLUMN "line" boolean DEFAULT false;
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "people_read_bio" varchar DEFAULT 'Read bio';
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "people_close_bio" varchar DEFAULT 'Close bio';
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "people_biography" varchar DEFAULT 'Biography';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_people_read_bio" varchar DEFAULT 'Read bio';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_people_close_bio" varchar DEFAULT 'Close bio';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_people_biography" varchar DEFAULT 'Biography';
  ALTER TABLE "payload"."pages_blocks_partners_grid_partners" ADD CONSTRAINT "pages_blocks_partners_grid_partners_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_partners_grid_partners" ADD CONSTRAINT "pages_blocks_partners_grid_partners_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_partners_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_partners_grid_partners_locales" ADD CONSTRAINT "pages_blocks_partners_grid_partners_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_partners_grid_partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_partners_grid" ADD CONSTRAINT "pages_blocks_partners_grid_header_cta_page_id_pages_id_fk" FOREIGN KEY ("header_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_partners_grid" ADD CONSTRAINT "pages_blocks_partners_grid_header_cta_file_id_media_id_fk" FOREIGN KEY ("header_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_partners_grid" ADD CONSTRAINT "pages_blocks_partners_grid_header_cta_division_id_divisions_id_fk" FOREIGN KEY ("header_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_partners_grid" ADD CONSTRAINT "pages_blocks_partners_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_partners_grid_locales" ADD CONSTRAINT "pages_blocks_partners_grid_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_partners_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_founders" ADD CONSTRAINT "pages_blocks_founders_header_cta_page_id_pages_id_fk" FOREIGN KEY ("header_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_founders" ADD CONSTRAINT "pages_blocks_founders_header_cta_file_id_media_id_fk" FOREIGN KEY ("header_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_founders" ADD CONSTRAINT "pages_blocks_founders_header_cta_division_id_divisions_id_fk" FOREIGN KEY ("header_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_founders" ADD CONSTRAINT "pages_blocks_founders_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_founders_locales" ADD CONSTRAINT "pages_blocks_founders_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_founders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_partners_grid_partners" ADD CONSTRAINT "_pages_v_blocks_partners_grid_partners_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_partners_grid_partners" ADD CONSTRAINT "_pages_v_blocks_partners_grid_partners_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_partners_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_partners_grid_partners_locales" ADD CONSTRAINT "_pages_v_blocks_partners_grid_partners_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_partners_grid_partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_partners_grid" ADD CONSTRAINT "_pages_v_blocks_partners_grid_header_cta_page_id_pages_id_fk" FOREIGN KEY ("header_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_partners_grid" ADD CONSTRAINT "_pages_v_blocks_partners_grid_header_cta_file_id_media_id_fk" FOREIGN KEY ("header_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_partners_grid" ADD CONSTRAINT "_pages_v_blocks_partners_grid_header_cta_division_id_divisions_id_fk" FOREIGN KEY ("header_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_partners_grid" ADD CONSTRAINT "_pages_v_blocks_partners_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_partners_grid_locales" ADD CONSTRAINT "_pages_v_blocks_partners_grid_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_partners_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_founders" ADD CONSTRAINT "_pages_v_blocks_founders_header_cta_page_id_pages_id_fk" FOREIGN KEY ("header_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_founders" ADD CONSTRAINT "_pages_v_blocks_founders_header_cta_file_id_media_id_fk" FOREIGN KEY ("header_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_founders" ADD CONSTRAINT "_pages_v_blocks_founders_header_cta_division_id_divisions_id_fk" FOREIGN KEY ("header_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_founders" ADD CONSTRAINT "_pages_v_blocks_founders_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_founders_locales" ADD CONSTRAINT "_pages_v_blocks_founders_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_founders"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_partners_grid_partners_order_idx" ON "payload"."pages_blocks_partners_grid_partners" USING btree ("_order");
  CREATE INDEX "pages_blocks_partners_grid_partners_parent_id_idx" ON "payload"."pages_blocks_partners_grid_partners" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_partners_grid_partners_logo_idx" ON "payload"."pages_blocks_partners_grid_partners" USING btree ("logo_id");
  CREATE UNIQUE INDEX "pages_blocks_partners_grid_partners_locales_locale_parent_id" ON "payload"."pages_blocks_partners_grid_partners_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_partners_grid_partners_locales_parent_id_idx" ON "payload"."pages_blocks_partners_grid_partners_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_partners_grid_order_idx" ON "payload"."pages_blocks_partners_grid" USING btree ("_order");
  CREATE INDEX "pages_blocks_partners_grid_parent_id_idx" ON "payload"."pages_blocks_partners_grid" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_partners_grid_path_idx" ON "payload"."pages_blocks_partners_grid" USING btree ("_path");
  CREATE INDEX "pages_blocks_partners_grid_header_cta_header_cta_page_idx" ON "payload"."pages_blocks_partners_grid" USING btree ("header_cta_page_id");
  CREATE INDEX "pages_blocks_partners_grid_header_cta_header_cta_file_idx" ON "payload"."pages_blocks_partners_grid" USING btree ("header_cta_file_id");
  CREATE INDEX "pages_blocks_partners_grid_header_cta_header_cta_divisio_idx" ON "payload"."pages_blocks_partners_grid" USING btree ("header_cta_division_id");
  CREATE UNIQUE INDEX "pages_blocks_partners_grid_locales_locale_parent_id_unique" ON "payload"."pages_blocks_partners_grid_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_partners_grid_locales_parent_id_idx" ON "payload"."pages_blocks_partners_grid_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_founders_order_idx" ON "payload"."pages_blocks_founders" USING btree ("_order");
  CREATE INDEX "pages_blocks_founders_parent_id_idx" ON "payload"."pages_blocks_founders" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_founders_path_idx" ON "payload"."pages_blocks_founders" USING btree ("_path");
  CREATE INDEX "pages_blocks_founders_header_cta_header_cta_page_idx" ON "payload"."pages_blocks_founders" USING btree ("header_cta_page_id");
  CREATE INDEX "pages_blocks_founders_header_cta_header_cta_file_idx" ON "payload"."pages_blocks_founders" USING btree ("header_cta_file_id");
  CREATE INDEX "pages_blocks_founders_header_cta_header_cta_division_idx" ON "payload"."pages_blocks_founders" USING btree ("header_cta_division_id");
  CREATE UNIQUE INDEX "pages_blocks_founders_locales_locale_parent_id_unique" ON "payload"."pages_blocks_founders_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_founders_locales_parent_id_idx" ON "payload"."pages_blocks_founders_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_partners_grid_partners_order_idx" ON "payload"."_pages_v_blocks_partners_grid_partners" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_partners_grid_partners_parent_id_idx" ON "payload"."_pages_v_blocks_partners_grid_partners" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_partners_grid_partners_logo_idx" ON "payload"."_pages_v_blocks_partners_grid_partners" USING btree ("logo_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_partners_grid_partners_locales_locale_parent" ON "payload"."_pages_v_blocks_partners_grid_partners_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_partners_grid_partners_locales_parent_id_idx" ON "payload"."_pages_v_blocks_partners_grid_partners_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_partners_grid_order_idx" ON "payload"."_pages_v_blocks_partners_grid" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_partners_grid_parent_id_idx" ON "payload"."_pages_v_blocks_partners_grid" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_partners_grid_path_idx" ON "payload"."_pages_v_blocks_partners_grid" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_partners_grid_header_cta_header_cta_page_idx" ON "payload"."_pages_v_blocks_partners_grid" USING btree ("header_cta_page_id");
  CREATE INDEX "_pages_v_blocks_partners_grid_header_cta_header_cta_file_idx" ON "payload"."_pages_v_blocks_partners_grid" USING btree ("header_cta_file_id");
  CREATE INDEX "_pages_v_blocks_partners_grid_header_cta_header_cta_divi_idx" ON "payload"."_pages_v_blocks_partners_grid" USING btree ("header_cta_division_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_partners_grid_locales_locale_parent_id_uniqu" ON "payload"."_pages_v_blocks_partners_grid_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_partners_grid_locales_parent_id_idx" ON "payload"."_pages_v_blocks_partners_grid_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_founders_order_idx" ON "payload"."_pages_v_blocks_founders" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_founders_parent_id_idx" ON "payload"."_pages_v_blocks_founders" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_founders_path_idx" ON "payload"."_pages_v_blocks_founders" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_founders_header_cta_header_cta_page_idx" ON "payload"."_pages_v_blocks_founders" USING btree ("header_cta_page_id");
  CREATE INDEX "_pages_v_blocks_founders_header_cta_header_cta_file_idx" ON "payload"."_pages_v_blocks_founders" USING btree ("header_cta_file_id");
  CREATE INDEX "_pages_v_blocks_founders_header_cta_header_cta_division_idx" ON "payload"."_pages_v_blocks_founders" USING btree ("header_cta_division_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_founders_locales_locale_parent_id_unique" ON "payload"."_pages_v_blocks_founders_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_founders_locales_parent_id_idx" ON "payload"."_pages_v_blocks_founders_locales" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."pages_blocks_partners_grid_partners" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."pages_blocks_partners_grid_partners_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."pages_blocks_partners_grid" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."pages_blocks_partners_grid_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."pages_blocks_founders" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."pages_blocks_founders_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."_pages_v_blocks_partners_grid_partners" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."_pages_v_blocks_partners_grid_partners_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."_pages_v_blocks_partners_grid" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."_pages_v_blocks_partners_grid_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."_pages_v_blocks_founders" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."_pages_v_blocks_founders_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "payload"."pages_blocks_partners_grid_partners" CASCADE;
  DROP TABLE "payload"."pages_blocks_partners_grid_partners_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_partners_grid" CASCADE;
  DROP TABLE "payload"."pages_blocks_partners_grid_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_founders" CASCADE;
  DROP TABLE "payload"."pages_blocks_founders_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_partners_grid_partners" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_partners_grid_partners_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_partners_grid" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_partners_grid_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_founders" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_founders_locales" CASCADE;
  ALTER TABLE "payload"."ui_strings_locales" ALTER COLUMN "people_previous" SET DEFAULT 'Previous leaders';
  ALTER TABLE "payload"."ui_strings_locales" ALTER COLUMN "people_next" SET DEFAULT 'Next leaders';
  ALTER TABLE "payload"."ui_strings_locales" ALTER COLUMN "people_slider" SET DEFAULT 'Leadership team, scroll sideways';
  ALTER TABLE "payload"."_ui_strings_v_locales" ALTER COLUMN "version_people_previous" SET DEFAULT 'Previous leaders';
  ALTER TABLE "payload"."_ui_strings_v_locales" ALTER COLUMN "version_people_next" SET DEFAULT 'Next leaders';
  ALTER TABLE "payload"."_ui_strings_v_locales" ALTER COLUMN "version_people_slider" SET DEFAULT 'Leadership team, scroll sideways';
  ALTER TABLE "payload"."pages_blocks_page_hero" DROP COLUMN "line";
  ALTER TABLE "payload"."_pages_v_blocks_page_hero" DROP COLUMN "line";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "people_read_bio";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "people_close_bio";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "people_biography";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_people_read_bio";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_people_close_bio";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_people_biography";
  DROP TYPE "payload"."enum_pages_blocks_partners_grid_header_layout";
  DROP TYPE "payload"."enum_pages_blocks_partners_grid_header_cta_type";
  DROP TYPE "payload"."enum_pages_blocks_partners_grid_header_cta_style";
  DROP TYPE "payload"."enum_pages_blocks_partners_grid_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_partners_grid_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_partners_grid_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_partners_grid_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_partners_grid_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_partners_grid_section_motion";
  DROP TYPE "payload"."enum_pages_blocks_founders_header_layout";
  DROP TYPE "payload"."enum_pages_blocks_founders_header_cta_type";
  DROP TYPE "payload"."enum_pages_blocks_founders_header_cta_style";
  DROP TYPE "payload"."enum_pages_blocks_founders_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_founders_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_founders_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_founders_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_founders_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_founders_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_partners_grid_header_layout";
  DROP TYPE "payload"."enum__pages_v_blocks_partners_grid_header_cta_type";
  DROP TYPE "payload"."enum__pages_v_blocks_partners_grid_header_cta_style";
  DROP TYPE "payload"."enum__pages_v_blocks_partners_grid_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_partners_grid_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_partners_grid_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_partners_grid_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_partners_grid_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_partners_grid_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_founders_header_layout";
  DROP TYPE "payload"."enum__pages_v_blocks_founders_header_cta_type";
  DROP TYPE "payload"."enum__pages_v_blocks_founders_header_cta_style";
  DROP TYPE "payload"."enum__pages_v_blocks_founders_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_founders_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_founders_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_founders_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_founders_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_founders_section_motion";`)
}
