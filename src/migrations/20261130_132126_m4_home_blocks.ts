import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "payload"."enum_pages_blocks_home_hero_ctas_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum_pages_blocks_home_hero_ctas_cta_style" AS ENUM('outline', 'clay', 'link');
  CREATE TYPE "payload"."enum_pages_blocks_home_hero_section_theme" AS ENUM('limestone', 'ivory', 'burgundy');
  CREATE TYPE "payload"."enum_pages_blocks_home_hero_section_spacing_top" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_home_hero_section_spacing_bottom" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_home_hero_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_home_hero_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_home_hero_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_projects_showcase_section_theme" AS ENUM('limestone', 'ivory', 'burgundy');
  CREATE TYPE "payload"."enum_pages_blocks_projects_showcase_section_spacing_top" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_projects_showcase_section_spacing_bottom" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_projects_showcase_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_projects_showcase_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_projects_showcase_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_quote_band_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum_pages_blocks_quote_band_cta_style" AS ENUM('outline', 'clay', 'link');
  CREATE TYPE "payload"."enum_pages_blocks_quote_band_section_theme" AS ENUM('limestone', 'ivory', 'burgundy');
  CREATE TYPE "payload"."enum_pages_blocks_quote_band_section_spacing_top" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_quote_band_section_spacing_bottom" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_quote_band_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_quote_band_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_quote_band_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_statement_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum_pages_blocks_statement_cta_style" AS ENUM('outline', 'clay', 'link');
  CREATE TYPE "payload"."enum_pages_blocks_statement_section_theme" AS ENUM('limestone', 'ivory', 'burgundy');
  CREATE TYPE "payload"."enum_pages_blocks_statement_section_spacing_top" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_statement_section_spacing_bottom" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_statement_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_statement_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_statement_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_home_hero_ctas_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum__pages_v_blocks_home_hero_ctas_cta_style" AS ENUM('outline', 'clay', 'link');
  CREATE TYPE "payload"."enum__pages_v_blocks_home_hero_section_theme" AS ENUM('limestone', 'ivory', 'burgundy');
  CREATE TYPE "payload"."enum__pages_v_blocks_home_hero_section_spacing_top" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_home_hero_section_spacing_bottom" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_home_hero_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_home_hero_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_home_hero_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_projects_showcase_section_theme" AS ENUM('limestone', 'ivory', 'burgundy');
  CREATE TYPE "payload"."enum__pages_v_blocks_projects_showcase_section_spacing_top" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_projects_showcase_section_spacing_bottom" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_projects_showcase_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_projects_showcase_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_projects_showcase_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_quote_band_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum__pages_v_blocks_quote_band_cta_style" AS ENUM('outline', 'clay', 'link');
  CREATE TYPE "payload"."enum__pages_v_blocks_quote_band_section_theme" AS ENUM('limestone', 'ivory', 'burgundy');
  CREATE TYPE "payload"."enum__pages_v_blocks_quote_band_section_spacing_top" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_quote_band_section_spacing_bottom" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_quote_band_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_quote_band_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_quote_band_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_statement_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum__pages_v_blocks_statement_cta_style" AS ENUM('outline', 'clay', 'link');
  CREATE TYPE "payload"."enum__pages_v_blocks_statement_section_theme" AS ENUM('limestone', 'ivory', 'burgundy');
  CREATE TYPE "payload"."enum__pages_v_blocks_statement_section_spacing_top" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_statement_section_spacing_bottom" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_statement_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_statement_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_statement_section_motion" AS ENUM('inherit', 'off');
  ALTER TYPE "payload"."enum_pages_blocks_split_pictures" ADD VALUE 'wide';
  ALTER TYPE "payload"."enum_pages_blocks_pictures_pictures" ADD VALUE 'wide';
  ALTER TYPE "payload"."enum__pages_v_blocks_split_pictures" ADD VALUE 'wide';
  ALTER TYPE "payload"."enum__pages_v_blocks_pictures_pictures" ADD VALUE 'wide';
  CREATE TABLE "payload"."pages_blocks_home_hero_ctas" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"cta_type" "payload"."enum_pages_blocks_home_hero_ctas_cta_type" DEFAULT 'internal',
  	"cta_new_tab" boolean,
  	"cta_page_id" integer,
  	"cta_url" varchar,
  	"cta_anchor" varchar,
  	"cta_email" varchar,
  	"cta_tel" varchar,
  	"cta_file_id" integer,
  	"cta_division_id" integer,
  	"cta_style" "payload"."enum_pages_blocks_home_hero_ctas_cta_style" DEFAULT 'outline'
  );
  
  CREATE TABLE "payload"."pages_blocks_home_hero_ctas_locales" (
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_home_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"mobile_image_id" integer,
  	"section_theme" "payload"."enum_pages_blocks_home_hero_section_theme" DEFAULT 'burgundy',
  	"section_spacing_top" "payload"."enum_pages_blocks_home_hero_section_spacing_top" DEFAULT 'none',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_home_hero_section_spacing_bottom" DEFAULT 'none',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_home_hero_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_home_hero_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_home_hero_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_home_hero_locales" (
  	"label" varchar,
  	"title" varchar,
  	"sub" varchar,
  	"lede" varchar,
  	"caption" varchar,
  	"caption_note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_projects_showcase_panels" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"project_id" integer,
  	"image_id" integer
  );
  
  CREATE TABLE "payload"."pages_blocks_projects_showcase_panels_locales" (
  	"status" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_projects_showcase" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"section_theme" "payload"."enum_pages_blocks_projects_showcase_section_theme" DEFAULT 'burgundy',
  	"section_spacing_top" "payload"."enum_pages_blocks_projects_showcase_section_spacing_top" DEFAULT 'none',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_projects_showcase_section_spacing_bottom" DEFAULT 'none',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_projects_showcase_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_projects_showcase_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_projects_showcase_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_quote_band" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"cta_type" "payload"."enum_pages_blocks_quote_band_cta_type" DEFAULT 'internal',
  	"cta_new_tab" boolean,
  	"cta_page_id" integer,
  	"cta_url" varchar,
  	"cta_anchor" varchar,
  	"cta_email" varchar,
  	"cta_tel" varchar,
  	"cta_file_id" integer,
  	"cta_division_id" integer,
  	"cta_style" "payload"."enum_pages_blocks_quote_band_cta_style" DEFAULT 'outline',
  	"pattern_strip" boolean DEFAULT true,
  	"section_theme" "payload"."enum_pages_blocks_quote_band_section_theme" DEFAULT 'limestone',
  	"section_spacing_top" "payload"."enum_pages_blocks_quote_band_section_spacing_top" DEFAULT '160',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_quote_band_section_spacing_bottom" DEFAULT '160',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_quote_band_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_quote_band_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_quote_band_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_quote_band_locales" (
  	"label" varchar,
  	"quote" varchar,
  	"attribution" varchar,
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_statement_lines" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer
  );
  
  CREATE TABLE "payload"."pages_blocks_statement_lines_locales" (
  	"before" varchar,
  	"after" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_statement" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"cta_type" "payload"."enum_pages_blocks_statement_cta_type" DEFAULT 'internal',
  	"cta_new_tab" boolean,
  	"cta_page_id" integer,
  	"cta_url" varchar,
  	"cta_anchor" varchar,
  	"cta_email" varchar,
  	"cta_tel" varchar,
  	"cta_file_id" integer,
  	"cta_division_id" integer,
  	"cta_style" "payload"."enum_pages_blocks_statement_cta_style" DEFAULT 'outline',
  	"section_theme" "payload"."enum_pages_blocks_statement_section_theme" DEFAULT 'limestone',
  	"section_spacing_top" "payload"."enum_pages_blocks_statement_section_spacing_top" DEFAULT '160',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_statement_section_spacing_bottom" DEFAULT '160',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_statement_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_statement_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_statement_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_statement_locales" (
  	"label" varchar,
  	"sub" varchar,
  	"lede" varchar,
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_home_hero_ctas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"cta_type" "payload"."enum__pages_v_blocks_home_hero_ctas_cta_type" DEFAULT 'internal',
  	"cta_new_tab" boolean,
  	"cta_page_id" integer,
  	"cta_url" varchar,
  	"cta_anchor" varchar,
  	"cta_email" varchar,
  	"cta_tel" varchar,
  	"cta_file_id" integer,
  	"cta_division_id" integer,
  	"cta_style" "payload"."enum__pages_v_blocks_home_hero_ctas_cta_style" DEFAULT 'outline',
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_home_hero_ctas_locales" (
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_home_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"mobile_image_id" integer,
  	"section_theme" "payload"."enum__pages_v_blocks_home_hero_section_theme" DEFAULT 'burgundy',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_home_hero_section_spacing_top" DEFAULT 'none',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_home_hero_section_spacing_bottom" DEFAULT 'none',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_home_hero_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_home_hero_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_home_hero_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_home_hero_locales" (
  	"label" varchar,
  	"title" varchar,
  	"sub" varchar,
  	"lede" varchar,
  	"caption" varchar,
  	"caption_note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_projects_showcase_panels" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"project_id" integer,
  	"image_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_projects_showcase_panels_locales" (
  	"status" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_projects_showcase" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"section_theme" "payload"."enum__pages_v_blocks_projects_showcase_section_theme" DEFAULT 'burgundy',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_projects_showcase_section_spacing_top" DEFAULT 'none',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_projects_showcase_section_spacing_bottom" DEFAULT 'none',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_projects_showcase_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_projects_showcase_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_projects_showcase_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_quote_band" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"cta_type" "payload"."enum__pages_v_blocks_quote_band_cta_type" DEFAULT 'internal',
  	"cta_new_tab" boolean,
  	"cta_page_id" integer,
  	"cta_url" varchar,
  	"cta_anchor" varchar,
  	"cta_email" varchar,
  	"cta_tel" varchar,
  	"cta_file_id" integer,
  	"cta_division_id" integer,
  	"cta_style" "payload"."enum__pages_v_blocks_quote_band_cta_style" DEFAULT 'outline',
  	"pattern_strip" boolean DEFAULT true,
  	"section_theme" "payload"."enum__pages_v_blocks_quote_band_section_theme" DEFAULT 'limestone',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_quote_band_section_spacing_top" DEFAULT '160',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_quote_band_section_spacing_bottom" DEFAULT '160',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_quote_band_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_quote_band_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_quote_band_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_quote_band_locales" (
  	"label" varchar,
  	"quote" varchar,
  	"attribution" varchar,
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_statement_lines" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_statement_lines_locales" (
  	"before" varchar,
  	"after" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_statement" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"cta_type" "payload"."enum__pages_v_blocks_statement_cta_type" DEFAULT 'internal',
  	"cta_new_tab" boolean,
  	"cta_page_id" integer,
  	"cta_url" varchar,
  	"cta_anchor" varchar,
  	"cta_email" varchar,
  	"cta_tel" varchar,
  	"cta_file_id" integer,
  	"cta_division_id" integer,
  	"cta_style" "payload"."enum__pages_v_blocks_statement_cta_style" DEFAULT 'outline',
  	"section_theme" "payload"."enum__pages_v_blocks_statement_section_theme" DEFAULT 'limestone',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_statement_section_spacing_top" DEFAULT '160',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_statement_section_spacing_bottom" DEFAULT '160',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_statement_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_statement_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_statement_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_statement_locales" (
  	"label" varchar,
  	"sub" varchar,
  	"lede" varchar,
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "payload"."pages_blocks_split_images" ADD COLUMN "height" numeric;
  ALTER TABLE "payload"."pages_blocks_split_locales" ADD COLUMN "header_sub" varchar;
  ALTER TABLE "payload"."pages_blocks_pictures_images" ADD COLUMN "height" numeric;
  ALTER TABLE "payload"."pages_blocks_figure_grid_items_locales" ADD COLUMN "value" varchar;
  ALTER TABLE "payload"."pages_blocks_figure_grid_locales" ADD COLUMN "header_sub" varchar;
  ALTER TABLE "payload"."pages_blocks_numbered_list_locales" ADD COLUMN "header_sub" varchar;
  ALTER TABLE "payload"."pages_blocks_row_list_locales" ADD COLUMN "header_sub" varchar;
  ALTER TABLE "payload"."pages_blocks_item_grid_locales" ADD COLUMN "header_sub" varchar;
  ALTER TABLE "payload"."pages_blocks_timeline_locales" ADD COLUMN "header_sub" varchar;
  ALTER TABLE "payload"."pages_blocks_leaders_slider_locales" ADD COLUMN "header_sub" varchar;
  ALTER TABLE "payload"."pages_blocks_insights_grid_locales" ADD COLUMN "header_sub" varchar;
  ALTER TABLE "payload"."pages_blocks_jobs_list_locales" ADD COLUMN "header_sub" varchar;
  ALTER TABLE "payload"."pages_blocks_downloads_list_locales" ADD COLUMN "header_sub" varchar;
  ALTER TABLE "payload"."pages_blocks_careers_band_locales" ADD COLUMN "header_sub" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_split_images" ADD COLUMN "height" numeric;
  ALTER TABLE "payload"."_pages_v_blocks_split_locales" ADD COLUMN "header_sub" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_pictures_images" ADD COLUMN "height" numeric;
  ALTER TABLE "payload"."_pages_v_blocks_figure_grid_items_locales" ADD COLUMN "value" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_figure_grid_locales" ADD COLUMN "header_sub" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_numbered_list_locales" ADD COLUMN "header_sub" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_row_list_locales" ADD COLUMN "header_sub" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_item_grid_locales" ADD COLUMN "header_sub" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_timeline_locales" ADD COLUMN "header_sub" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_leaders_slider_locales" ADD COLUMN "header_sub" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_insights_grid_locales" ADD COLUMN "header_sub" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list_locales" ADD COLUMN "header_sub" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_downloads_list_locales" ADD COLUMN "header_sub" varchar;
  ALTER TABLE "payload"."_pages_v_blocks_careers_band_locales" ADD COLUMN "header_sub" varchar;
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "general_quote" varchar DEFAULT '“{quote}”';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_general_quote" varchar DEFAULT '“{quote}”';
  ALTER TABLE "payload"."pages_blocks_home_hero_ctas" ADD CONSTRAINT "pages_blocks_home_hero_ctas_cta_page_id_pages_id_fk" FOREIGN KEY ("cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_home_hero_ctas" ADD CONSTRAINT "pages_blocks_home_hero_ctas_cta_file_id_media_id_fk" FOREIGN KEY ("cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_home_hero_ctas" ADD CONSTRAINT "pages_blocks_home_hero_ctas_cta_division_id_divisions_id_fk" FOREIGN KEY ("cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_home_hero_ctas" ADD CONSTRAINT "pages_blocks_home_hero_ctas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_home_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_home_hero_ctas_locales" ADD CONSTRAINT "pages_blocks_home_hero_ctas_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_home_hero_ctas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_home_hero" ADD CONSTRAINT "pages_blocks_home_hero_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_home_hero" ADD CONSTRAINT "pages_blocks_home_hero_mobile_image_id_media_id_fk" FOREIGN KEY ("mobile_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_home_hero" ADD CONSTRAINT "pages_blocks_home_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_home_hero_locales" ADD CONSTRAINT "pages_blocks_home_hero_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_home_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_projects_showcase_panels" ADD CONSTRAINT "pages_blocks_projects_showcase_panels_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "payload"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_projects_showcase_panels" ADD CONSTRAINT "pages_blocks_projects_showcase_panels_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_projects_showcase_panels" ADD CONSTRAINT "pages_blocks_projects_showcase_panels_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_projects_showcase"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_projects_showcase_panels_locales" ADD CONSTRAINT "pages_blocks_projects_showcase_panels_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_projects_showcase_panels"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_projects_showcase" ADD CONSTRAINT "pages_blocks_projects_showcase_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_quote_band" ADD CONSTRAINT "pages_blocks_quote_band_cta_page_id_pages_id_fk" FOREIGN KEY ("cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_quote_band" ADD CONSTRAINT "pages_blocks_quote_band_cta_file_id_media_id_fk" FOREIGN KEY ("cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_quote_band" ADD CONSTRAINT "pages_blocks_quote_band_cta_division_id_divisions_id_fk" FOREIGN KEY ("cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_quote_band" ADD CONSTRAINT "pages_blocks_quote_band_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_quote_band_locales" ADD CONSTRAINT "pages_blocks_quote_band_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_quote_band"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_statement_lines" ADD CONSTRAINT "pages_blocks_statement_lines_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_statement_lines" ADD CONSTRAINT "pages_blocks_statement_lines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_statement"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_statement_lines_locales" ADD CONSTRAINT "pages_blocks_statement_lines_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_statement_lines"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_statement" ADD CONSTRAINT "pages_blocks_statement_cta_page_id_pages_id_fk" FOREIGN KEY ("cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_statement" ADD CONSTRAINT "pages_blocks_statement_cta_file_id_media_id_fk" FOREIGN KEY ("cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_statement" ADD CONSTRAINT "pages_blocks_statement_cta_division_id_divisions_id_fk" FOREIGN KEY ("cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_statement" ADD CONSTRAINT "pages_blocks_statement_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_statement_locales" ADD CONSTRAINT "pages_blocks_statement_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_statement"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_home_hero_ctas" ADD CONSTRAINT "_pages_v_blocks_home_hero_ctas_cta_page_id_pages_id_fk" FOREIGN KEY ("cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_home_hero_ctas" ADD CONSTRAINT "_pages_v_blocks_home_hero_ctas_cta_file_id_media_id_fk" FOREIGN KEY ("cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_home_hero_ctas" ADD CONSTRAINT "_pages_v_blocks_home_hero_ctas_cta_division_id_divisions_id_fk" FOREIGN KEY ("cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_home_hero_ctas" ADD CONSTRAINT "_pages_v_blocks_home_hero_ctas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_home_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_home_hero_ctas_locales" ADD CONSTRAINT "_pages_v_blocks_home_hero_ctas_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_home_hero_ctas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_home_hero" ADD CONSTRAINT "_pages_v_blocks_home_hero_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_home_hero" ADD CONSTRAINT "_pages_v_blocks_home_hero_mobile_image_id_media_id_fk" FOREIGN KEY ("mobile_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_home_hero" ADD CONSTRAINT "_pages_v_blocks_home_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_home_hero_locales" ADD CONSTRAINT "_pages_v_blocks_home_hero_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_home_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_projects_showcase_panels" ADD CONSTRAINT "_pages_v_blocks_projects_showcase_panels_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "payload"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_projects_showcase_panels" ADD CONSTRAINT "_pages_v_blocks_projects_showcase_panels_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_projects_showcase_panels" ADD CONSTRAINT "_pages_v_blocks_projects_showcase_panels_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_projects_showcase"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_projects_showcase_panels_locales" ADD CONSTRAINT "_pages_v_blocks_projects_showcase_panels_locales_parent_i_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_projects_showcase_panels"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_projects_showcase" ADD CONSTRAINT "_pages_v_blocks_projects_showcase_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_quote_band" ADD CONSTRAINT "_pages_v_blocks_quote_band_cta_page_id_pages_id_fk" FOREIGN KEY ("cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_quote_band" ADD CONSTRAINT "_pages_v_blocks_quote_band_cta_file_id_media_id_fk" FOREIGN KEY ("cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_quote_band" ADD CONSTRAINT "_pages_v_blocks_quote_band_cta_division_id_divisions_id_fk" FOREIGN KEY ("cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_quote_band" ADD CONSTRAINT "_pages_v_blocks_quote_band_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_quote_band_locales" ADD CONSTRAINT "_pages_v_blocks_quote_band_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_quote_band"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_statement_lines" ADD CONSTRAINT "_pages_v_blocks_statement_lines_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_statement_lines" ADD CONSTRAINT "_pages_v_blocks_statement_lines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_statement"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_statement_lines_locales" ADD CONSTRAINT "_pages_v_blocks_statement_lines_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_statement_lines"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_statement" ADD CONSTRAINT "_pages_v_blocks_statement_cta_page_id_pages_id_fk" FOREIGN KEY ("cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_statement" ADD CONSTRAINT "_pages_v_blocks_statement_cta_file_id_media_id_fk" FOREIGN KEY ("cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_statement" ADD CONSTRAINT "_pages_v_blocks_statement_cta_division_id_divisions_id_fk" FOREIGN KEY ("cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_statement" ADD CONSTRAINT "_pages_v_blocks_statement_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_statement_locales" ADD CONSTRAINT "_pages_v_blocks_statement_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_statement"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_home_hero_ctas_order_idx" ON "payload"."pages_blocks_home_hero_ctas" USING btree ("_order");
  CREATE INDEX "pages_blocks_home_hero_ctas_parent_id_idx" ON "payload"."pages_blocks_home_hero_ctas" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_home_hero_ctas_cta_cta_page_idx" ON "payload"."pages_blocks_home_hero_ctas" USING btree ("cta_page_id");
  CREATE INDEX "pages_blocks_home_hero_ctas_cta_cta_file_idx" ON "payload"."pages_blocks_home_hero_ctas" USING btree ("cta_file_id");
  CREATE INDEX "pages_blocks_home_hero_ctas_cta_cta_division_idx" ON "payload"."pages_blocks_home_hero_ctas" USING btree ("cta_division_id");
  CREATE UNIQUE INDEX "pages_blocks_home_hero_ctas_locales_locale_parent_id_unique" ON "payload"."pages_blocks_home_hero_ctas_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_home_hero_ctas_locales_parent_id_idx" ON "payload"."pages_blocks_home_hero_ctas_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_home_hero_order_idx" ON "payload"."pages_blocks_home_hero" USING btree ("_order");
  CREATE INDEX "pages_blocks_home_hero_parent_id_idx" ON "payload"."pages_blocks_home_hero" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_home_hero_path_idx" ON "payload"."pages_blocks_home_hero" USING btree ("_path");
  CREATE INDEX "pages_blocks_home_hero_image_idx" ON "payload"."pages_blocks_home_hero" USING btree ("image_id");
  CREATE INDEX "pages_blocks_home_hero_mobile_image_idx" ON "payload"."pages_blocks_home_hero" USING btree ("mobile_image_id");
  CREATE UNIQUE INDEX "pages_blocks_home_hero_locales_locale_parent_id_unique" ON "payload"."pages_blocks_home_hero_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_home_hero_locales_parent_id_idx" ON "payload"."pages_blocks_home_hero_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_projects_showcase_panels_order_idx" ON "payload"."pages_blocks_projects_showcase_panels" USING btree ("_order");
  CREATE INDEX "pages_blocks_projects_showcase_panels_parent_id_idx" ON "payload"."pages_blocks_projects_showcase_panels" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_projects_showcase_panels_project_idx" ON "payload"."pages_blocks_projects_showcase_panels" USING btree ("project_id");
  CREATE INDEX "pages_blocks_projects_showcase_panels_image_idx" ON "payload"."pages_blocks_projects_showcase_panels" USING btree ("image_id");
  CREATE UNIQUE INDEX "pages_blocks_projects_showcase_panels_locales_locale_parent_" ON "payload"."pages_blocks_projects_showcase_panels_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_projects_showcase_panels_locales_parent_id_idx" ON "payload"."pages_blocks_projects_showcase_panels_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_projects_showcase_order_idx" ON "payload"."pages_blocks_projects_showcase" USING btree ("_order");
  CREATE INDEX "pages_blocks_projects_showcase_parent_id_idx" ON "payload"."pages_blocks_projects_showcase" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_projects_showcase_path_idx" ON "payload"."pages_blocks_projects_showcase" USING btree ("_path");
  CREATE INDEX "pages_blocks_quote_band_order_idx" ON "payload"."pages_blocks_quote_band" USING btree ("_order");
  CREATE INDEX "pages_blocks_quote_band_parent_id_idx" ON "payload"."pages_blocks_quote_band" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_quote_band_path_idx" ON "payload"."pages_blocks_quote_band" USING btree ("_path");
  CREATE INDEX "pages_blocks_quote_band_cta_cta_page_idx" ON "payload"."pages_blocks_quote_band" USING btree ("cta_page_id");
  CREATE INDEX "pages_blocks_quote_band_cta_cta_file_idx" ON "payload"."pages_blocks_quote_band" USING btree ("cta_file_id");
  CREATE INDEX "pages_blocks_quote_band_cta_cta_division_idx" ON "payload"."pages_blocks_quote_band" USING btree ("cta_division_id");
  CREATE UNIQUE INDEX "pages_blocks_quote_band_locales_locale_parent_id_unique" ON "payload"."pages_blocks_quote_band_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_quote_band_locales_parent_id_idx" ON "payload"."pages_blocks_quote_band_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_statement_lines_order_idx" ON "payload"."pages_blocks_statement_lines" USING btree ("_order");
  CREATE INDEX "pages_blocks_statement_lines_parent_id_idx" ON "payload"."pages_blocks_statement_lines" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_statement_lines_image_idx" ON "payload"."pages_blocks_statement_lines" USING btree ("image_id");
  CREATE UNIQUE INDEX "pages_blocks_statement_lines_locales_locale_parent_id_unique" ON "payload"."pages_blocks_statement_lines_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_statement_lines_locales_parent_id_idx" ON "payload"."pages_blocks_statement_lines_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_statement_order_idx" ON "payload"."pages_blocks_statement" USING btree ("_order");
  CREATE INDEX "pages_blocks_statement_parent_id_idx" ON "payload"."pages_blocks_statement" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_statement_path_idx" ON "payload"."pages_blocks_statement" USING btree ("_path");
  CREATE INDEX "pages_blocks_statement_cta_cta_page_idx" ON "payload"."pages_blocks_statement" USING btree ("cta_page_id");
  CREATE INDEX "pages_blocks_statement_cta_cta_file_idx" ON "payload"."pages_blocks_statement" USING btree ("cta_file_id");
  CREATE INDEX "pages_blocks_statement_cta_cta_division_idx" ON "payload"."pages_blocks_statement" USING btree ("cta_division_id");
  CREATE UNIQUE INDEX "pages_blocks_statement_locales_locale_parent_id_unique" ON "payload"."pages_blocks_statement_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_statement_locales_parent_id_idx" ON "payload"."pages_blocks_statement_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_home_hero_ctas_order_idx" ON "payload"."_pages_v_blocks_home_hero_ctas" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_home_hero_ctas_parent_id_idx" ON "payload"."_pages_v_blocks_home_hero_ctas" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_home_hero_ctas_cta_cta_page_idx" ON "payload"."_pages_v_blocks_home_hero_ctas" USING btree ("cta_page_id");
  CREATE INDEX "_pages_v_blocks_home_hero_ctas_cta_cta_file_idx" ON "payload"."_pages_v_blocks_home_hero_ctas" USING btree ("cta_file_id");
  CREATE INDEX "_pages_v_blocks_home_hero_ctas_cta_cta_division_idx" ON "payload"."_pages_v_blocks_home_hero_ctas" USING btree ("cta_division_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_home_hero_ctas_locales_locale_parent_id_uniq" ON "payload"."_pages_v_blocks_home_hero_ctas_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_home_hero_ctas_locales_parent_id_idx" ON "payload"."_pages_v_blocks_home_hero_ctas_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_home_hero_order_idx" ON "payload"."_pages_v_blocks_home_hero" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_home_hero_parent_id_idx" ON "payload"."_pages_v_blocks_home_hero" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_home_hero_path_idx" ON "payload"."_pages_v_blocks_home_hero" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_home_hero_image_idx" ON "payload"."_pages_v_blocks_home_hero" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_home_hero_mobile_image_idx" ON "payload"."_pages_v_blocks_home_hero" USING btree ("mobile_image_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_home_hero_locales_locale_parent_id_unique" ON "payload"."_pages_v_blocks_home_hero_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_home_hero_locales_parent_id_idx" ON "payload"."_pages_v_blocks_home_hero_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_projects_showcase_panels_order_idx" ON "payload"."_pages_v_blocks_projects_showcase_panels" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_projects_showcase_panels_parent_id_idx" ON "payload"."_pages_v_blocks_projects_showcase_panels" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_projects_showcase_panels_project_idx" ON "payload"."_pages_v_blocks_projects_showcase_panels" USING btree ("project_id");
  CREATE INDEX "_pages_v_blocks_projects_showcase_panels_image_idx" ON "payload"."_pages_v_blocks_projects_showcase_panels" USING btree ("image_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_projects_showcase_panels_locales_locale_pare" ON "payload"."_pages_v_blocks_projects_showcase_panels_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_projects_showcase_panels_locales_parent__idx" ON "payload"."_pages_v_blocks_projects_showcase_panels_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_projects_showcase_order_idx" ON "payload"."_pages_v_blocks_projects_showcase" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_projects_showcase_parent_id_idx" ON "payload"."_pages_v_blocks_projects_showcase" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_projects_showcase_path_idx" ON "payload"."_pages_v_blocks_projects_showcase" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_quote_band_order_idx" ON "payload"."_pages_v_blocks_quote_band" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_quote_band_parent_id_idx" ON "payload"."_pages_v_blocks_quote_band" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_quote_band_path_idx" ON "payload"."_pages_v_blocks_quote_band" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_quote_band_cta_cta_page_idx" ON "payload"."_pages_v_blocks_quote_band" USING btree ("cta_page_id");
  CREATE INDEX "_pages_v_blocks_quote_band_cta_cta_file_idx" ON "payload"."_pages_v_blocks_quote_band" USING btree ("cta_file_id");
  CREATE INDEX "_pages_v_blocks_quote_band_cta_cta_division_idx" ON "payload"."_pages_v_blocks_quote_band" USING btree ("cta_division_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_quote_band_locales_locale_parent_id_unique" ON "payload"."_pages_v_blocks_quote_band_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_quote_band_locales_parent_id_idx" ON "payload"."_pages_v_blocks_quote_band_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_statement_lines_order_idx" ON "payload"."_pages_v_blocks_statement_lines" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_statement_lines_parent_id_idx" ON "payload"."_pages_v_blocks_statement_lines" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_statement_lines_image_idx" ON "payload"."_pages_v_blocks_statement_lines" USING btree ("image_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_statement_lines_locales_locale_parent_id_uni" ON "payload"."_pages_v_blocks_statement_lines_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_statement_lines_locales_parent_id_idx" ON "payload"."_pages_v_blocks_statement_lines_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_statement_order_idx" ON "payload"."_pages_v_blocks_statement" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_statement_parent_id_idx" ON "payload"."_pages_v_blocks_statement" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_statement_path_idx" ON "payload"."_pages_v_blocks_statement" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_statement_cta_cta_page_idx" ON "payload"."_pages_v_blocks_statement" USING btree ("cta_page_id");
  CREATE INDEX "_pages_v_blocks_statement_cta_cta_file_idx" ON "payload"."_pages_v_blocks_statement" USING btree ("cta_file_id");
  CREATE INDEX "_pages_v_blocks_statement_cta_cta_division_idx" ON "payload"."_pages_v_blocks_statement" USING btree ("cta_division_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_statement_locales_locale_parent_id_unique" ON "payload"."_pages_v_blocks_statement_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_statement_locales_parent_id_idx" ON "payload"."_pages_v_blocks_statement_locales" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "payload"."pages_blocks_home_hero_ctas" CASCADE;
  DROP TABLE "payload"."pages_blocks_home_hero_ctas_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_home_hero" CASCADE;
  DROP TABLE "payload"."pages_blocks_home_hero_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_projects_showcase_panels" CASCADE;
  DROP TABLE "payload"."pages_blocks_projects_showcase_panels_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_projects_showcase" CASCADE;
  DROP TABLE "payload"."pages_blocks_quote_band" CASCADE;
  DROP TABLE "payload"."pages_blocks_quote_band_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_statement_lines" CASCADE;
  DROP TABLE "payload"."pages_blocks_statement_lines_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_statement" CASCADE;
  DROP TABLE "payload"."pages_blocks_statement_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_home_hero_ctas" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_home_hero_ctas_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_home_hero" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_home_hero_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_projects_showcase_panels" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_projects_showcase_panels_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_projects_showcase" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_quote_band" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_quote_band_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_statement_lines" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_statement_lines_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_statement" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_statement_locales" CASCADE;
  ALTER TABLE "payload"."pages_blocks_split" ALTER COLUMN "pictures" SET DATA TYPE text;
  ALTER TABLE "payload"."pages_blocks_split" ALTER COLUMN "pictures" SET DEFAULT 'none'::text;
  DROP TYPE "payload"."enum_pages_blocks_split_pictures";
  CREATE TYPE "payload"."enum_pages_blocks_split_pictures" AS ENUM('none', 'pair', 'strip');
  ALTER TABLE "payload"."pages_blocks_split" ALTER COLUMN "pictures" SET DEFAULT 'none'::"payload"."enum_pages_blocks_split_pictures";
  ALTER TABLE "payload"."pages_blocks_split" ALTER COLUMN "pictures" SET DATA TYPE "payload"."enum_pages_blocks_split_pictures" USING "pictures"::"payload"."enum_pages_blocks_split_pictures";
  ALTER TABLE "payload"."pages_blocks_pictures" ALTER COLUMN "pictures" SET DATA TYPE text;
  ALTER TABLE "payload"."pages_blocks_pictures" ALTER COLUMN "pictures" SET DEFAULT 'pair'::text;
  DROP TYPE "payload"."enum_pages_blocks_pictures_pictures";
  CREATE TYPE "payload"."enum_pages_blocks_pictures_pictures" AS ENUM('pair', 'strip');
  ALTER TABLE "payload"."pages_blocks_pictures" ALTER COLUMN "pictures" SET DEFAULT 'pair'::"payload"."enum_pages_blocks_pictures_pictures";
  ALTER TABLE "payload"."pages_blocks_pictures" ALTER COLUMN "pictures" SET DATA TYPE "payload"."enum_pages_blocks_pictures_pictures" USING "pictures"::"payload"."enum_pages_blocks_pictures_pictures";
  ALTER TABLE "payload"."_pages_v_blocks_split" ALTER COLUMN "pictures" SET DATA TYPE text;
  ALTER TABLE "payload"."_pages_v_blocks_split" ALTER COLUMN "pictures" SET DEFAULT 'none'::text;
  DROP TYPE "payload"."enum__pages_v_blocks_split_pictures";
  CREATE TYPE "payload"."enum__pages_v_blocks_split_pictures" AS ENUM('none', 'pair', 'strip');
  ALTER TABLE "payload"."_pages_v_blocks_split" ALTER COLUMN "pictures" SET DEFAULT 'none'::"payload"."enum__pages_v_blocks_split_pictures";
  ALTER TABLE "payload"."_pages_v_blocks_split" ALTER COLUMN "pictures" SET DATA TYPE "payload"."enum__pages_v_blocks_split_pictures" USING "pictures"::"payload"."enum__pages_v_blocks_split_pictures";
  ALTER TABLE "payload"."_pages_v_blocks_pictures" ALTER COLUMN "pictures" SET DATA TYPE text;
  ALTER TABLE "payload"."_pages_v_blocks_pictures" ALTER COLUMN "pictures" SET DEFAULT 'pair'::text;
  DROP TYPE "payload"."enum__pages_v_blocks_pictures_pictures";
  CREATE TYPE "payload"."enum__pages_v_blocks_pictures_pictures" AS ENUM('pair', 'strip');
  ALTER TABLE "payload"."_pages_v_blocks_pictures" ALTER COLUMN "pictures" SET DEFAULT 'pair'::"payload"."enum__pages_v_blocks_pictures_pictures";
  ALTER TABLE "payload"."_pages_v_blocks_pictures" ALTER COLUMN "pictures" SET DATA TYPE "payload"."enum__pages_v_blocks_pictures_pictures" USING "pictures"::"payload"."enum__pages_v_blocks_pictures_pictures";
  ALTER TABLE "payload"."pages_blocks_split_images" DROP COLUMN "height";
  ALTER TABLE "payload"."pages_blocks_split_locales" DROP COLUMN "header_sub";
  ALTER TABLE "payload"."pages_blocks_pictures_images" DROP COLUMN "height";
  ALTER TABLE "payload"."pages_blocks_figure_grid_items_locales" DROP COLUMN "value";
  ALTER TABLE "payload"."pages_blocks_figure_grid_locales" DROP COLUMN "header_sub";
  ALTER TABLE "payload"."pages_blocks_numbered_list_locales" DROP COLUMN "header_sub";
  ALTER TABLE "payload"."pages_blocks_row_list_locales" DROP COLUMN "header_sub";
  ALTER TABLE "payload"."pages_blocks_item_grid_locales" DROP COLUMN "header_sub";
  ALTER TABLE "payload"."pages_blocks_timeline_locales" DROP COLUMN "header_sub";
  ALTER TABLE "payload"."pages_blocks_leaders_slider_locales" DROP COLUMN "header_sub";
  ALTER TABLE "payload"."pages_blocks_insights_grid_locales" DROP COLUMN "header_sub";
  ALTER TABLE "payload"."pages_blocks_jobs_list_locales" DROP COLUMN "header_sub";
  ALTER TABLE "payload"."pages_blocks_downloads_list_locales" DROP COLUMN "header_sub";
  ALTER TABLE "payload"."pages_blocks_careers_band_locales" DROP COLUMN "header_sub";
  ALTER TABLE "payload"."_pages_v_blocks_split_images" DROP COLUMN "height";
  ALTER TABLE "payload"."_pages_v_blocks_split_locales" DROP COLUMN "header_sub";
  ALTER TABLE "payload"."_pages_v_blocks_pictures_images" DROP COLUMN "height";
  ALTER TABLE "payload"."_pages_v_blocks_figure_grid_items_locales" DROP COLUMN "value";
  ALTER TABLE "payload"."_pages_v_blocks_figure_grid_locales" DROP COLUMN "header_sub";
  ALTER TABLE "payload"."_pages_v_blocks_numbered_list_locales" DROP COLUMN "header_sub";
  ALTER TABLE "payload"."_pages_v_blocks_row_list_locales" DROP COLUMN "header_sub";
  ALTER TABLE "payload"."_pages_v_blocks_item_grid_locales" DROP COLUMN "header_sub";
  ALTER TABLE "payload"."_pages_v_blocks_timeline_locales" DROP COLUMN "header_sub";
  ALTER TABLE "payload"."_pages_v_blocks_leaders_slider_locales" DROP COLUMN "header_sub";
  ALTER TABLE "payload"."_pages_v_blocks_insights_grid_locales" DROP COLUMN "header_sub";
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list_locales" DROP COLUMN "header_sub";
  ALTER TABLE "payload"."_pages_v_blocks_downloads_list_locales" DROP COLUMN "header_sub";
  ALTER TABLE "payload"."_pages_v_blocks_careers_band_locales" DROP COLUMN "header_sub";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "general_quote";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_general_quote";
  DROP TYPE "payload"."enum_pages_blocks_home_hero_ctas_cta_type";
  DROP TYPE "payload"."enum_pages_blocks_home_hero_ctas_cta_style";
  DROP TYPE "payload"."enum_pages_blocks_home_hero_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_home_hero_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_home_hero_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_home_hero_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_home_hero_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_home_hero_section_motion";
  DROP TYPE "payload"."enum_pages_blocks_projects_showcase_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_projects_showcase_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_projects_showcase_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_projects_showcase_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_projects_showcase_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_projects_showcase_section_motion";
  DROP TYPE "payload"."enum_pages_blocks_quote_band_cta_type";
  DROP TYPE "payload"."enum_pages_blocks_quote_band_cta_style";
  DROP TYPE "payload"."enum_pages_blocks_quote_band_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_quote_band_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_quote_band_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_quote_band_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_quote_band_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_quote_band_section_motion";
  DROP TYPE "payload"."enum_pages_blocks_statement_cta_type";
  DROP TYPE "payload"."enum_pages_blocks_statement_cta_style";
  DROP TYPE "payload"."enum_pages_blocks_statement_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_statement_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_statement_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_statement_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_statement_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_statement_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_home_hero_ctas_cta_type";
  DROP TYPE "payload"."enum__pages_v_blocks_home_hero_ctas_cta_style";
  DROP TYPE "payload"."enum__pages_v_blocks_home_hero_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_home_hero_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_home_hero_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_home_hero_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_home_hero_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_home_hero_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_projects_showcase_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_projects_showcase_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_projects_showcase_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_projects_showcase_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_projects_showcase_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_projects_showcase_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_quote_band_cta_type";
  DROP TYPE "payload"."enum__pages_v_blocks_quote_band_cta_style";
  DROP TYPE "payload"."enum__pages_v_blocks_quote_band_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_quote_band_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_quote_band_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_quote_band_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_quote_band_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_quote_band_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_statement_cta_type";
  DROP TYPE "payload"."enum__pages_v_blocks_statement_cta_style";
  DROP TYPE "payload"."enum__pages_v_blocks_statement_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_statement_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_statement_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_statement_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_statement_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_statement_section_motion";`)
}
