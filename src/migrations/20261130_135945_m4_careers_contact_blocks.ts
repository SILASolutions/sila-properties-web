import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "payload"."enum_pages_blocks_office_map_section_theme" AS ENUM('limestone', 'ivory', 'burgundy');
  CREATE TYPE "payload"."enum_pages_blocks_office_map_section_spacing_top" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_office_map_section_spacing_bottom" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_office_map_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_office_map_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_office_map_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_jobs_list_empty_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum_pages_blocks_jobs_list_empty_cta_style" AS ENUM('outline', 'clay', 'link');
  CREATE TYPE "payload"."enum_pages_blocks_jobs_list_more_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum_pages_blocks_jobs_list_more_cta_style" AS ENUM('outline', 'clay', 'link');
  CREATE TYPE "payload"."enum__pages_v_blocks_office_map_section_theme" AS ENUM('limestone', 'ivory', 'burgundy');
  CREATE TYPE "payload"."enum__pages_v_blocks_office_map_section_spacing_top" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_office_map_section_spacing_bottom" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_office_map_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_office_map_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_office_map_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_jobs_list_empty_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum__pages_v_blocks_jobs_list_empty_cta_style" AS ENUM('outline', 'clay', 'link');
  CREATE TYPE "payload"."enum__pages_v_blocks_jobs_list_more_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum__pages_v_blocks_jobs_list_more_cta_style" AS ENUM('outline', 'clay', 'link');
  CREATE TABLE "payload"."pages_blocks_office_map" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"maps_url" varchar,
  	"embed_url" varchar,
  	"section_theme" "payload"."enum_pages_blocks_office_map_section_theme" DEFAULT 'limestone',
  	"section_spacing_top" "payload"."enum_pages_blocks_office_map_section_spacing_top" DEFAULT '160',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_office_map_section_spacing_bottom" DEFAULT '160',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_office_map_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_office_map_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_office_map_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_office_map_locales" (
  	"label" varchar,
  	"title" varchar,
  	"sub" varchar,
  	"address" varchar,
  	"maps_label" varchar,
  	"place" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_office_map" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"maps_url" varchar,
  	"embed_url" varchar,
  	"section_theme" "payload"."enum__pages_v_blocks_office_map_section_theme" DEFAULT 'limestone',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_office_map_section_spacing_top" DEFAULT '160',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_office_map_section_spacing_bottom" DEFAULT '160',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_office_map_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_office_map_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_office_map_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_office_map_locales" (
  	"label" varchar,
  	"title" varchar,
  	"sub" varchar,
  	"address" varchar,
  	"maps_label" varchar,
  	"place" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "payload"."pages_blocks_page_hero_locales" ADD COLUMN "lede" varchar;
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD COLUMN "empty_cta_type" "payload"."enum_pages_blocks_jobs_list_empty_cta_type" DEFAULT 'internal';
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD COLUMN "empty_cta_new_tab" boolean;
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD COLUMN "empty_cta_page_id" integer;
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD COLUMN "empty_cta_url" varchar;
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD COLUMN "empty_cta_anchor" varchar;
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD COLUMN "empty_cta_email" varchar;
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD COLUMN "empty_cta_tel" varchar;
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD COLUMN "empty_cta_file_id" integer;
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD COLUMN "empty_cta_division_id" integer;
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD COLUMN "empty_cta_style" "payload"."enum_pages_blocks_jobs_list_empty_cta_style" DEFAULT 'outline';
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD COLUMN "more_cta_type" "payload"."enum_pages_blocks_jobs_list_more_cta_type" DEFAULT 'internal';
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD COLUMN "more_cta_new_tab" boolean;
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD COLUMN "more_cta_page_id" integer;
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD COLUMN "more_cta_url" varchar;
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD COLUMN "more_cta_anchor" varchar;
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD COLUMN "more_cta_email" varchar;
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD COLUMN "more_cta_tel" varchar;
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD COLUMN "more_cta_file_id" integer;
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD COLUMN "more_cta_division_id" integer;
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD COLUMN "more_cta_style" "payload"."enum_pages_blocks_jobs_list_more_cta_style" DEFAULT 'outline';
  ALTER TABLE "payload"."pages_blocks_jobs_list_locales" ADD COLUMN "empty_cta_label" varchar;
  ALTER TABLE "payload"."pages_blocks_jobs_list_locales" ADD COLUMN "more_text" varchar;
  ALTER TABLE "payload"."pages_blocks_jobs_list_locales" ADD COLUMN "more_cta_label" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_page_hero_locales" ADD COLUMN "lede" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD COLUMN "empty_cta_type" "payload"."enum__pages_v_blocks_jobs_list_empty_cta_type" DEFAULT 'internal';
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD COLUMN "empty_cta_new_tab" boolean;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD COLUMN "empty_cta_page_id" integer;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD COLUMN "empty_cta_url" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD COLUMN "empty_cta_anchor" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD COLUMN "empty_cta_email" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD COLUMN "empty_cta_tel" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD COLUMN "empty_cta_file_id" integer;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD COLUMN "empty_cta_division_id" integer;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD COLUMN "empty_cta_style" "payload"."enum__pages_v_blocks_jobs_list_empty_cta_style" DEFAULT 'outline';
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD COLUMN "more_cta_type" "payload"."enum__pages_v_blocks_jobs_list_more_cta_type" DEFAULT 'internal';
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD COLUMN "more_cta_new_tab" boolean;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD COLUMN "more_cta_page_id" integer;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD COLUMN "more_cta_url" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD COLUMN "more_cta_anchor" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD COLUMN "more_cta_email" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD COLUMN "more_cta_tel" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD COLUMN "more_cta_file_id" integer;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD COLUMN "more_cta_division_id" integer;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD COLUMN "more_cta_style" "payload"."enum__pages_v_blocks_jobs_list_more_cta_style" DEFAULT 'outline';
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list_locales" ADD COLUMN "empty_cta_label" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list_locales" ADD COLUMN "more_text" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list_locales" ADD COLUMN "more_cta_label" varchar;
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "general_show_map" varchar DEFAULT 'Show the map';
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "general_map_title" varchar DEFAULT 'Map: {place}';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_general_show_map" varchar DEFAULT 'Show the map';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_general_map_title" varchar DEFAULT 'Map: {place}';
  ALTER TABLE "payload"."pages_blocks_office_map" ADD CONSTRAINT "pages_blocks_office_map_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_office_map_locales" ADD CONSTRAINT "pages_blocks_office_map_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_office_map"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_office_map" ADD CONSTRAINT "_pages_v_blocks_office_map_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_office_map_locales" ADD CONSTRAINT "_pages_v_blocks_office_map_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_office_map"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_office_map_order_idx" ON "payload"."pages_blocks_office_map" USING btree ("_order");
  CREATE INDEX "pages_blocks_office_map_parent_id_idx" ON "payload"."pages_blocks_office_map" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_office_map_path_idx" ON "payload"."pages_blocks_office_map" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_office_map_locales_locale_parent_id_unique" ON "payload"."pages_blocks_office_map_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_office_map_locales_parent_id_idx" ON "payload"."pages_blocks_office_map_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_office_map_order_idx" ON "payload"."_pages_v_blocks_office_map" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_office_map_parent_id_idx" ON "payload"."_pages_v_blocks_office_map" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_office_map_path_idx" ON "payload"."_pages_v_blocks_office_map" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_office_map_locales_locale_parent_id_unique" ON "payload"."_pages_v_blocks_office_map_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_office_map_locales_parent_id_idx" ON "payload"."_pages_v_blocks_office_map_locales" USING btree ("_parent_id");
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD CONSTRAINT "pages_blocks_jobs_list_empty_cta_page_id_pages_id_fk" FOREIGN KEY ("empty_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD CONSTRAINT "pages_blocks_jobs_list_empty_cta_file_id_media_id_fk" FOREIGN KEY ("empty_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD CONSTRAINT "pages_blocks_jobs_list_empty_cta_division_id_divisions_id_fk" FOREIGN KEY ("empty_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD CONSTRAINT "pages_blocks_jobs_list_more_cta_page_id_pages_id_fk" FOREIGN KEY ("more_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD CONSTRAINT "pages_blocks_jobs_list_more_cta_file_id_media_id_fk" FOREIGN KEY ("more_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD CONSTRAINT "pages_blocks_jobs_list_more_cta_division_id_divisions_id_fk" FOREIGN KEY ("more_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD CONSTRAINT "_pages_v_blocks_jobs_list_empty_cta_page_id_pages_id_fk" FOREIGN KEY ("empty_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD CONSTRAINT "_pages_v_blocks_jobs_list_empty_cta_file_id_media_id_fk" FOREIGN KEY ("empty_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD CONSTRAINT "_pages_v_blocks_jobs_list_empty_cta_division_id_divisions_id_fk" FOREIGN KEY ("empty_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD CONSTRAINT "_pages_v_blocks_jobs_list_more_cta_page_id_pages_id_fk" FOREIGN KEY ("more_cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD CONSTRAINT "_pages_v_blocks_jobs_list_more_cta_file_id_media_id_fk" FOREIGN KEY ("more_cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD CONSTRAINT "_pages_v_blocks_jobs_list_more_cta_division_id_divisions_id_fk" FOREIGN KEY ("more_cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_blocks_jobs_list_empty_cta_empty_cta_page_idx" ON "payload"."pages_blocks_jobs_list" USING btree ("empty_cta_page_id");
  CREATE INDEX "pages_blocks_jobs_list_empty_cta_empty_cta_file_idx" ON "payload"."pages_blocks_jobs_list" USING btree ("empty_cta_file_id");
  CREATE INDEX "pages_blocks_jobs_list_empty_cta_empty_cta_division_idx" ON "payload"."pages_blocks_jobs_list" USING btree ("empty_cta_division_id");
  CREATE INDEX "pages_blocks_jobs_list_more_cta_more_cta_page_idx" ON "payload"."pages_blocks_jobs_list" USING btree ("more_cta_page_id");
  CREATE INDEX "pages_blocks_jobs_list_more_cta_more_cta_file_idx" ON "payload"."pages_blocks_jobs_list" USING btree ("more_cta_file_id");
  CREATE INDEX "pages_blocks_jobs_list_more_cta_more_cta_division_idx" ON "payload"."pages_blocks_jobs_list" USING btree ("more_cta_division_id");
  CREATE INDEX "_pages_v_blocks_jobs_list_empty_cta_empty_cta_page_idx" ON "payload"."_pages_v_blocks_jobs_list" USING btree ("empty_cta_page_id");
  CREATE INDEX "_pages_v_blocks_jobs_list_empty_cta_empty_cta_file_idx" ON "payload"."_pages_v_blocks_jobs_list" USING btree ("empty_cta_file_id");
  CREATE INDEX "_pages_v_blocks_jobs_list_empty_cta_empty_cta_division_idx" ON "payload"."_pages_v_blocks_jobs_list" USING btree ("empty_cta_division_id");
  CREATE INDEX "_pages_v_blocks_jobs_list_more_cta_more_cta_page_idx" ON "payload"."_pages_v_blocks_jobs_list" USING btree ("more_cta_page_id");
  CREATE INDEX "_pages_v_blocks_jobs_list_more_cta_more_cta_file_idx" ON "payload"."_pages_v_blocks_jobs_list" USING btree ("more_cta_file_id");
  CREATE INDEX "_pages_v_blocks_jobs_list_more_cta_more_cta_division_idx" ON "payload"."_pages_v_blocks_jobs_list" USING btree ("more_cta_division_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."pages_blocks_office_map" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."pages_blocks_office_map_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."_pages_v_blocks_office_map" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."_pages_v_blocks_office_map_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "payload"."pages_blocks_office_map" CASCADE;
  DROP TABLE "payload"."pages_blocks_office_map_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_office_map" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_office_map_locales" CASCADE;
  ALTER TABLE "payload"."pages_blocks_jobs_list" DROP CONSTRAINT "pages_blocks_jobs_list_empty_cta_page_id_pages_id_fk";
  
  ALTER TABLE "payload"."pages_blocks_jobs_list" DROP CONSTRAINT "pages_blocks_jobs_list_empty_cta_file_id_media_id_fk";
  
  ALTER TABLE "payload"."pages_blocks_jobs_list" DROP CONSTRAINT "pages_blocks_jobs_list_empty_cta_division_id_divisions_id_fk";
  
  ALTER TABLE "payload"."pages_blocks_jobs_list" DROP CONSTRAINT "pages_blocks_jobs_list_more_cta_page_id_pages_id_fk";
  
  ALTER TABLE "payload"."pages_blocks_jobs_list" DROP CONSTRAINT "pages_blocks_jobs_list_more_cta_file_id_media_id_fk";
  
  ALTER TABLE "payload"."pages_blocks_jobs_list" DROP CONSTRAINT "pages_blocks_jobs_list_more_cta_division_id_divisions_id_fk";
  
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP CONSTRAINT "_pages_v_blocks_jobs_list_empty_cta_page_id_pages_id_fk";
  
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP CONSTRAINT "_pages_v_blocks_jobs_list_empty_cta_file_id_media_id_fk";
  
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP CONSTRAINT "_pages_v_blocks_jobs_list_empty_cta_division_id_divisions_id_fk";
  
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP CONSTRAINT "_pages_v_blocks_jobs_list_more_cta_page_id_pages_id_fk";
  
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP CONSTRAINT "_pages_v_blocks_jobs_list_more_cta_file_id_media_id_fk";
  
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP CONSTRAINT "_pages_v_blocks_jobs_list_more_cta_division_id_divisions_id_fk";
  
  DROP INDEX "payload"."pages_blocks_jobs_list_empty_cta_empty_cta_page_idx";
  DROP INDEX "payload"."pages_blocks_jobs_list_empty_cta_empty_cta_file_idx";
  DROP INDEX "payload"."pages_blocks_jobs_list_empty_cta_empty_cta_division_idx";
  DROP INDEX "payload"."pages_blocks_jobs_list_more_cta_more_cta_page_idx";
  DROP INDEX "payload"."pages_blocks_jobs_list_more_cta_more_cta_file_idx";
  DROP INDEX "payload"."pages_blocks_jobs_list_more_cta_more_cta_division_idx";
  DROP INDEX "payload"."_pages_v_blocks_jobs_list_empty_cta_empty_cta_page_idx";
  DROP INDEX "payload"."_pages_v_blocks_jobs_list_empty_cta_empty_cta_file_idx";
  DROP INDEX "payload"."_pages_v_blocks_jobs_list_empty_cta_empty_cta_division_idx";
  DROP INDEX "payload"."_pages_v_blocks_jobs_list_more_cta_more_cta_page_idx";
  DROP INDEX "payload"."_pages_v_blocks_jobs_list_more_cta_more_cta_file_idx";
  DROP INDEX "payload"."_pages_v_blocks_jobs_list_more_cta_more_cta_division_idx";
  ALTER TABLE "payload"."pages_blocks_page_hero_locales" DROP COLUMN "lede";
  ALTER TABLE "payload"."pages_blocks_jobs_list" DROP COLUMN "empty_cta_type";
  ALTER TABLE "payload"."pages_blocks_jobs_list" DROP COLUMN "empty_cta_new_tab";
  ALTER TABLE "payload"."pages_blocks_jobs_list" DROP COLUMN "empty_cta_page_id";
  ALTER TABLE "payload"."pages_blocks_jobs_list" DROP COLUMN "empty_cta_url";
  ALTER TABLE "payload"."pages_blocks_jobs_list" DROP COLUMN "empty_cta_anchor";
  ALTER TABLE "payload"."pages_blocks_jobs_list" DROP COLUMN "empty_cta_email";
  ALTER TABLE "payload"."pages_blocks_jobs_list" DROP COLUMN "empty_cta_tel";
  ALTER TABLE "payload"."pages_blocks_jobs_list" DROP COLUMN "empty_cta_file_id";
  ALTER TABLE "payload"."pages_blocks_jobs_list" DROP COLUMN "empty_cta_division_id";
  ALTER TABLE "payload"."pages_blocks_jobs_list" DROP COLUMN "empty_cta_style";
  ALTER TABLE "payload"."pages_blocks_jobs_list" DROP COLUMN "more_cta_type";
  ALTER TABLE "payload"."pages_blocks_jobs_list" DROP COLUMN "more_cta_new_tab";
  ALTER TABLE "payload"."pages_blocks_jobs_list" DROP COLUMN "more_cta_page_id";
  ALTER TABLE "payload"."pages_blocks_jobs_list" DROP COLUMN "more_cta_url";
  ALTER TABLE "payload"."pages_blocks_jobs_list" DROP COLUMN "more_cta_anchor";
  ALTER TABLE "payload"."pages_blocks_jobs_list" DROP COLUMN "more_cta_email";
  ALTER TABLE "payload"."pages_blocks_jobs_list" DROP COLUMN "more_cta_tel";
  ALTER TABLE "payload"."pages_blocks_jobs_list" DROP COLUMN "more_cta_file_id";
  ALTER TABLE "payload"."pages_blocks_jobs_list" DROP COLUMN "more_cta_division_id";
  ALTER TABLE "payload"."pages_blocks_jobs_list" DROP COLUMN "more_cta_style";
  ALTER TABLE "payload"."pages_blocks_jobs_list_locales" DROP COLUMN "empty_cta_label";
  ALTER TABLE "payload"."pages_blocks_jobs_list_locales" DROP COLUMN "more_text";
  ALTER TABLE "payload"."pages_blocks_jobs_list_locales" DROP COLUMN "more_cta_label";
  ALTER TABLE "payload"."_pages_v_blocks_page_hero_locales" DROP COLUMN "lede";
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP COLUMN "empty_cta_type";
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP COLUMN "empty_cta_new_tab";
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP COLUMN "empty_cta_page_id";
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP COLUMN "empty_cta_url";
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP COLUMN "empty_cta_anchor";
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP COLUMN "empty_cta_email";
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP COLUMN "empty_cta_tel";
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP COLUMN "empty_cta_file_id";
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP COLUMN "empty_cta_division_id";
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP COLUMN "empty_cta_style";
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP COLUMN "more_cta_type";
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP COLUMN "more_cta_new_tab";
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP COLUMN "more_cta_page_id";
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP COLUMN "more_cta_url";
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP COLUMN "more_cta_anchor";
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP COLUMN "more_cta_email";
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP COLUMN "more_cta_tel";
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP COLUMN "more_cta_file_id";
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP COLUMN "more_cta_division_id";
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP COLUMN "more_cta_style";
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list_locales" DROP COLUMN "empty_cta_label";
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list_locales" DROP COLUMN "more_text";
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list_locales" DROP COLUMN "more_cta_label";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "general_show_map";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "general_map_title";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_general_show_map";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_general_map_title";
  DROP TYPE "payload"."enum_pages_blocks_office_map_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_office_map_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_office_map_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_office_map_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_office_map_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_office_map_section_motion";
  DROP TYPE "payload"."enum_pages_blocks_jobs_list_empty_cta_type";
  DROP TYPE "payload"."enum_pages_blocks_jobs_list_empty_cta_style";
  DROP TYPE "payload"."enum_pages_blocks_jobs_list_more_cta_type";
  DROP TYPE "payload"."enum_pages_blocks_jobs_list_more_cta_style";
  DROP TYPE "payload"."enum__pages_v_blocks_office_map_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_office_map_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_office_map_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_office_map_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_office_map_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_office_map_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_jobs_list_empty_cta_type";
  DROP TYPE "payload"."enum__pages_v_blocks_jobs_list_empty_cta_style";
  DROP TYPE "payload"."enum__pages_v_blocks_jobs_list_more_cta_type";
  DROP TYPE "payload"."enum__pages_v_blocks_jobs_list_more_cta_style";`)
}
