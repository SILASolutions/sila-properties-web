import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "payload"."enum_pages_blocks_portfolio_grid_section_theme" AS ENUM('limestone', 'ivory', 'burgundy');
  CREATE TYPE "payload"."enum_pages_blocks_portfolio_grid_section_spacing_top" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_portfolio_grid_section_spacing_bottom" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_portfolio_grid_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_portfolio_grid_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_portfolio_grid_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_portfolio_grid_section_theme" AS ENUM('limestone', 'ivory', 'burgundy');
  CREATE TYPE "payload"."enum__pages_v_blocks_portfolio_grid_section_spacing_top" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_portfolio_grid_section_spacing_bottom" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_portfolio_grid_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_portfolio_grid_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_portfolio_grid_section_motion" AS ENUM('inherit', 'off');
  CREATE TABLE "payload"."pages_blocks_portfolio_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"tabs" boolean DEFAULT true,
  	"section_theme" "payload"."enum_pages_blocks_portfolio_grid_section_theme" DEFAULT 'limestone',
  	"section_spacing_top" "payload"."enum_pages_blocks_portfolio_grid_section_spacing_top" DEFAULT '80',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_portfolio_grid_section_spacing_bottom" DEFAULT '160',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_portfolio_grid_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_portfolio_grid_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_portfolio_grid_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_portfolio_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"tabs" boolean DEFAULT true,
  	"section_theme" "payload"."enum__pages_v_blocks_portfolio_grid_section_theme" DEFAULT 'limestone',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_portfolio_grid_section_spacing_top" DEFAULT '80',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_portfolio_grid_section_spacing_bottom" DEFAULT '160',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_portfolio_grid_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_portfolio_grid_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_portfolio_grid_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "payload"."pages_blocks_page_hero" ADD COLUMN "copy_at" numeric;
  ALTER TABLE "payload"."_pages_v_blocks_page_hero" ADD COLUMN "copy_at" numeric;
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "project_enquiry_label" varchar DEFAULT 'Register your interest';
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "project_enquiry_title" varchar DEFAULT 'TELL US WHAT
  YOU’RE LOOKING FOR';
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "project_enquiry_body" varchar DEFAULT 'Whether you are looking for a home, a retreat or a workplace, our team will gladly arrange a private walkthrough.';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_project_enquiry_label" varchar DEFAULT 'Register your interest';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_project_enquiry_title" varchar DEFAULT 'TELL US WHAT
  YOU’RE LOOKING FOR';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_project_enquiry_body" varchar DEFAULT 'Whether you are looking for a home, a retreat or a workplace, our team will gladly arrange a private walkthrough.';
  ALTER TABLE "payload"."pages_blocks_portfolio_grid" ADD CONSTRAINT "pages_blocks_portfolio_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_portfolio_grid" ADD CONSTRAINT "_pages_v_blocks_portfolio_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_portfolio_grid_order_idx" ON "payload"."pages_blocks_portfolio_grid" USING btree ("_order");
  CREATE INDEX "pages_blocks_portfolio_grid_parent_id_idx" ON "payload"."pages_blocks_portfolio_grid" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_portfolio_grid_path_idx" ON "payload"."pages_blocks_portfolio_grid" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_portfolio_grid_order_idx" ON "payload"."_pages_v_blocks_portfolio_grid" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_portfolio_grid_parent_id_idx" ON "payload"."_pages_v_blocks_portfolio_grid" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_portfolio_grid_path_idx" ON "payload"."_pages_v_blocks_portfolio_grid" USING btree ("_path");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "payload"."pages_blocks_portfolio_grid" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_portfolio_grid" CASCADE;
  ALTER TABLE "payload"."pages_blocks_page_hero" DROP COLUMN "copy_at";
  ALTER TABLE "payload"."_pages_v_blocks_page_hero" DROP COLUMN "copy_at";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "project_enquiry_label";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "project_enquiry_title";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "project_enquiry_body";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_project_enquiry_label";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_project_enquiry_title";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_project_enquiry_body";
  DROP TYPE "payload"."enum_pages_blocks_portfolio_grid_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_portfolio_grid_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_portfolio_grid_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_portfolio_grid_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_portfolio_grid_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_portfolio_grid_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_portfolio_grid_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_portfolio_grid_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_portfolio_grid_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_portfolio_grid_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_portfolio_grid_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_portfolio_grid_section_motion";`)
}
