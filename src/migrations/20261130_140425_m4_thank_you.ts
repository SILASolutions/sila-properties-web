import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "payload"."enum_pages_blocks_thank_you_ctas_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum_pages_blocks_thank_you_ctas_cta_style" AS ENUM('outline', 'clay', 'link');
  CREATE TYPE "payload"."enum_pages_blocks_thank_you_section_theme" AS ENUM('limestone', 'ivory', 'burgundy');
  CREATE TYPE "payload"."enum_pages_blocks_thank_you_section_spacing_top" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_thank_you_section_spacing_bottom" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum_pages_blocks_thank_you_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum_pages_blocks_thank_you_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum_pages_blocks_thank_you_section_motion" AS ENUM('inherit', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_thank_you_ctas_cta_type" AS ENUM('internal', 'document', 'external', 'anchor', 'email', 'tel', 'file');
  CREATE TYPE "payload"."enum__pages_v_blocks_thank_you_ctas_cta_style" AS ENUM('outline', 'clay', 'link');
  CREATE TYPE "payload"."enum__pages_v_blocks_thank_you_section_theme" AS ENUM('limestone', 'ivory', 'burgundy');
  CREATE TYPE "payload"."enum__pages_v_blocks_thank_you_section_spacing_top" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_thank_you_section_spacing_bottom" AS ENUM('none', '80', '120', '160', 'custom');
  CREATE TYPE "payload"."enum__pages_v_blocks_thank_you_section_snap" AS ENUM('auto', 'start', 'off');
  CREATE TYPE "payload"."enum__pages_v_blocks_thank_you_section_hide_on" AS ENUM('none', 'mobile', 'desktop');
  CREATE TYPE "payload"."enum__pages_v_blocks_thank_you_section_motion" AS ENUM('inherit', 'off');
  CREATE TABLE "payload"."pages_blocks_thank_you_ctas" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"cta_type" "payload"."enum_pages_blocks_thank_you_ctas_cta_type" DEFAULT 'internal',
  	"cta_new_tab" boolean,
  	"cta_page_id" integer,
  	"cta_url" varchar,
  	"cta_anchor" varchar,
  	"cta_email" varchar,
  	"cta_tel" varchar,
  	"cta_file_id" integer,
  	"cta_division_id" integer,
  	"cta_style" "payload"."enum_pages_blocks_thank_you_ctas_cta_style" DEFAULT 'outline'
  );
  
  CREATE TABLE "payload"."pages_blocks_thank_you_ctas_locales" (
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."pages_blocks_thank_you" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"section_theme" "payload"."enum_pages_blocks_thank_you_section_theme" DEFAULT 'burgundy',
  	"section_spacing_top" "payload"."enum_pages_blocks_thank_you_section_spacing_top" DEFAULT 'none',
  	"section_spacing_bottom" "payload"."enum_pages_blocks_thank_you_section_spacing_bottom" DEFAULT 'none',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum_pages_blocks_thank_you_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum_pages_blocks_thank_you_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum_pages_blocks_thank_you_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."pages_blocks_thank_you_locales" (
  	"title" varchar,
  	"body" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_thank_you_ctas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"cta_type" "payload"."enum__pages_v_blocks_thank_you_ctas_cta_type" DEFAULT 'internal',
  	"cta_new_tab" boolean,
  	"cta_page_id" integer,
  	"cta_url" varchar,
  	"cta_anchor" varchar,
  	"cta_email" varchar,
  	"cta_tel" varchar,
  	"cta_file_id" integer,
  	"cta_division_id" integer,
  	"cta_style" "payload"."enum__pages_v_blocks_thank_you_ctas_cta_style" DEFAULT 'outline',
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_thank_you_ctas_locales" (
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_thank_you" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"section_theme" "payload"."enum__pages_v_blocks_thank_you_section_theme" DEFAULT 'burgundy',
  	"section_spacing_top" "payload"."enum__pages_v_blocks_thank_you_section_spacing_top" DEFAULT 'none',
  	"section_spacing_bottom" "payload"."enum__pages_v_blocks_thank_you_section_spacing_bottom" DEFAULT 'none',
  	"section_custom_spacing_top_desktop" numeric,
  	"section_custom_spacing_top_mobile" numeric,
  	"section_custom_spacing_bottom_desktop" numeric,
  	"section_custom_spacing_bottom_mobile" numeric,
  	"section_snap" "payload"."enum__pages_v_blocks_thank_you_section_snap" DEFAULT 'auto',
  	"section_anchor" varchar,
  	"section_hide_on" "payload"."enum__pages_v_blocks_thank_you_section_hide_on" DEFAULT 'none',
  	"section_motion" "payload"."enum__pages_v_blocks_thank_you_section_motion" DEFAULT 'inherit',
  	"section_visible_from" timestamp(3) with time zone,
  	"section_visible_until" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "payload"."_pages_v_blocks_thank_you_locales" (
  	"title" varchar,
  	"body" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "payload"."pages_blocks_thank_you_ctas" ADD CONSTRAINT "pages_blocks_thank_you_ctas_cta_page_id_pages_id_fk" FOREIGN KEY ("cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_thank_you_ctas" ADD CONSTRAINT "pages_blocks_thank_you_ctas_cta_file_id_media_id_fk" FOREIGN KEY ("cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_thank_you_ctas" ADD CONSTRAINT "pages_blocks_thank_you_ctas_cta_division_id_divisions_id_fk" FOREIGN KEY ("cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_thank_you_ctas" ADD CONSTRAINT "pages_blocks_thank_you_ctas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_thank_you"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_thank_you_ctas_locales" ADD CONSTRAINT "pages_blocks_thank_you_ctas_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_thank_you_ctas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_thank_you" ADD CONSTRAINT "pages_blocks_thank_you_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."pages_blocks_thank_you_locales" ADD CONSTRAINT "pages_blocks_thank_you_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."pages_blocks_thank_you"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_thank_you_ctas" ADD CONSTRAINT "_pages_v_blocks_thank_you_ctas_cta_page_id_pages_id_fk" FOREIGN KEY ("cta_page_id") REFERENCES "payload"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_thank_you_ctas" ADD CONSTRAINT "_pages_v_blocks_thank_you_ctas_cta_file_id_media_id_fk" FOREIGN KEY ("cta_file_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_thank_you_ctas" ADD CONSTRAINT "_pages_v_blocks_thank_you_ctas_cta_division_id_divisions_id_fk" FOREIGN KEY ("cta_division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_thank_you_ctas" ADD CONSTRAINT "_pages_v_blocks_thank_you_ctas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_thank_you"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_thank_you_ctas_locales" ADD CONSTRAINT "_pages_v_blocks_thank_you_ctas_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_thank_you_ctas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_thank_you" ADD CONSTRAINT "_pages_v_blocks_thank_you_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_thank_you_locales" ADD CONSTRAINT "_pages_v_blocks_thank_you_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_pages_v_blocks_thank_you"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_thank_you_ctas_order_idx" ON "payload"."pages_blocks_thank_you_ctas" USING btree ("_order");
  CREATE INDEX "pages_blocks_thank_you_ctas_parent_id_idx" ON "payload"."pages_blocks_thank_you_ctas" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_thank_you_ctas_cta_cta_page_idx" ON "payload"."pages_blocks_thank_you_ctas" USING btree ("cta_page_id");
  CREATE INDEX "pages_blocks_thank_you_ctas_cta_cta_file_idx" ON "payload"."pages_blocks_thank_you_ctas" USING btree ("cta_file_id");
  CREATE INDEX "pages_blocks_thank_you_ctas_cta_cta_division_idx" ON "payload"."pages_blocks_thank_you_ctas" USING btree ("cta_division_id");
  CREATE UNIQUE INDEX "pages_blocks_thank_you_ctas_locales_locale_parent_id_unique" ON "payload"."pages_blocks_thank_you_ctas_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_thank_you_ctas_locales_parent_id_idx" ON "payload"."pages_blocks_thank_you_ctas_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_thank_you_order_idx" ON "payload"."pages_blocks_thank_you" USING btree ("_order");
  CREATE INDEX "pages_blocks_thank_you_parent_id_idx" ON "payload"."pages_blocks_thank_you" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_thank_you_path_idx" ON "payload"."pages_blocks_thank_you" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_thank_you_locales_locale_parent_id_unique" ON "payload"."pages_blocks_thank_you_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_thank_you_locales_parent_id_idx" ON "payload"."pages_blocks_thank_you_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_thank_you_ctas_order_idx" ON "payload"."_pages_v_blocks_thank_you_ctas" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_thank_you_ctas_parent_id_idx" ON "payload"."_pages_v_blocks_thank_you_ctas" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_thank_you_ctas_cta_cta_page_idx" ON "payload"."_pages_v_blocks_thank_you_ctas" USING btree ("cta_page_id");
  CREATE INDEX "_pages_v_blocks_thank_you_ctas_cta_cta_file_idx" ON "payload"."_pages_v_blocks_thank_you_ctas" USING btree ("cta_file_id");
  CREATE INDEX "_pages_v_blocks_thank_you_ctas_cta_cta_division_idx" ON "payload"."_pages_v_blocks_thank_you_ctas" USING btree ("cta_division_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_thank_you_ctas_locales_locale_parent_id_uniq" ON "payload"."_pages_v_blocks_thank_you_ctas_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_thank_you_ctas_locales_parent_id_idx" ON "payload"."_pages_v_blocks_thank_you_ctas_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_thank_you_order_idx" ON "payload"."_pages_v_blocks_thank_you" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_thank_you_parent_id_idx" ON "payload"."_pages_v_blocks_thank_you" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_thank_you_path_idx" ON "payload"."_pages_v_blocks_thank_you" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_thank_you_locales_locale_parent_id_unique" ON "payload"."_pages_v_blocks_thank_you_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_thank_you_locales_parent_id_idx" ON "payload"."_pages_v_blocks_thank_you_locales" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "payload"."pages_blocks_thank_you_ctas" CASCADE;
  DROP TABLE "payload"."pages_blocks_thank_you_ctas_locales" CASCADE;
  DROP TABLE "payload"."pages_blocks_thank_you" CASCADE;
  DROP TABLE "payload"."pages_blocks_thank_you_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_thank_you_ctas" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_thank_you_ctas_locales" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_thank_you" CASCADE;
  DROP TABLE "payload"."_pages_v_blocks_thank_you_locales" CASCADE;
  DROP TYPE "payload"."enum_pages_blocks_thank_you_ctas_cta_type";
  DROP TYPE "payload"."enum_pages_blocks_thank_you_ctas_cta_style";
  DROP TYPE "payload"."enum_pages_blocks_thank_you_section_theme";
  DROP TYPE "payload"."enum_pages_blocks_thank_you_section_spacing_top";
  DROP TYPE "payload"."enum_pages_blocks_thank_you_section_spacing_bottom";
  DROP TYPE "payload"."enum_pages_blocks_thank_you_section_snap";
  DROP TYPE "payload"."enum_pages_blocks_thank_you_section_hide_on";
  DROP TYPE "payload"."enum_pages_blocks_thank_you_section_motion";
  DROP TYPE "payload"."enum__pages_v_blocks_thank_you_ctas_cta_type";
  DROP TYPE "payload"."enum__pages_v_blocks_thank_you_ctas_cta_style";
  DROP TYPE "payload"."enum__pages_v_blocks_thank_you_section_theme";
  DROP TYPE "payload"."enum__pages_v_blocks_thank_you_section_spacing_top";
  DROP TYPE "payload"."enum__pages_v_blocks_thank_you_section_spacing_bottom";
  DROP TYPE "payload"."enum__pages_v_blocks_thank_you_section_snap";
  DROP TYPE "payload"."enum__pages_v_blocks_thank_you_section_hide_on";
  DROP TYPE "payload"."enum__pages_v_blocks_thank_you_section_motion";`)
}
