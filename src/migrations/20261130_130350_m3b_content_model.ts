import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "payload"."enum_projects_glance_icon" AS ENUM('building', 'home', 'bed', 'calendar', 'check', 'phase', 'area', 'layers', 'height', 'leaf', 'location', 'architect');
  CREATE TYPE "payload"."enum_projects_category" AS ENUM('city-residences', 'second-homes', 'workplaces');
  CREATE TYPE "payload"."enum__projects_v_version_glance_icon" AS ENUM('building', 'home', 'bed', 'calendar', 'check', 'phase', 'area', 'layers', 'height', 'leaf', 'location', 'architect');
  CREATE TYPE "payload"."enum__projects_v_version_category" AS ENUM('city-residences', 'second-homes', 'workplaces');
  CREATE TABLE "payload"."projects_rera_registrations" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"number" varchar
  );
  
  CREATE TABLE "payload"."projects_rera_registrations_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."projects_glance" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "payload"."enum_projects_glance_icon"
  );
  
  CREATE TABLE "payload"."projects_glance_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."projects_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer
  );
  
  CREATE TABLE "payload"."projects_gallery_locales" (
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "payload"."_projects_v_version_rera_registrations" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"number" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_projects_v_version_rera_registrations_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_projects_v_version_glance" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"icon" "payload"."enum__projects_v_version_glance_icon",
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_projects_v_version_glance_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload"."_projects_v_version_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "payload"."_projects_v_version_gallery_locales" (
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "payload"."_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "payload"."projects" ADD COLUMN "category" "payload"."enum_projects_category";
  ALTER TABLE "payload"."projects" ADD COLUMN "hero_image_id" integer;
  ALTER TABLE "payload"."projects" ADD COLUMN "card_image_id" integer;
  ALTER TABLE "payload"."projects" ADD COLUMN "brochure_id" integer;
  ALTER TABLE "payload"."projects" ADD COLUMN "rera_authority" varchar DEFAULT 'MahaRERA';
  ALTER TABLE "payload"."projects" ADD COLUMN "rera_website" varchar DEFAULT 'maharera.maharashtra.gov.in';
  ALTER TABLE "payload"."projects" ADD COLUMN "rera_qr_id" integer;
  ALTER TABLE "payload"."projects" ADD COLUMN "order" numeric DEFAULT 0;
  ALTER TABLE "payload"."projects_locales" ADD COLUMN "kicker_note" varchar;
  ALTER TABLE "payload"."projects_locales" ADD COLUMN "tagline" varchar;
  ALTER TABLE "payload"."projects_locales" ADD COLUMN "subtitle" varchar;
  ALTER TABLE "payload"."projects_locales" ADD COLUMN "lead" varchar;
  ALTER TABLE "payload"."projects_locales" ADD COLUMN "hero_caption" varchar;
  ALTER TABLE "payload"."projects_locales" ADD COLUMN "overview_title" varchar;
  ALTER TABLE "payload"."projects_locales" ADD COLUMN "overview_body" varchar;
  ALTER TABLE "payload"."projects_locales" ADD COLUMN "gallery_note" varchar;
  ALTER TABLE "payload"."projects_locales" ADD COLUMN "disclaimer" varchar;
  ALTER TABLE "payload"."_projects_v" ADD COLUMN "version_category" "payload"."enum__projects_v_version_category";
  ALTER TABLE "payload"."_projects_v" ADD COLUMN "version_hero_image_id" integer;
  ALTER TABLE "payload"."_projects_v" ADD COLUMN "version_card_image_id" integer;
  ALTER TABLE "payload"."_projects_v" ADD COLUMN "version_brochure_id" integer;
  ALTER TABLE "payload"."_projects_v" ADD COLUMN "version_rera_authority" varchar DEFAULT 'MahaRERA';
  ALTER TABLE "payload"."_projects_v" ADD COLUMN "version_rera_website" varchar DEFAULT 'maharera.maharashtra.gov.in';
  ALTER TABLE "payload"."_projects_v" ADD COLUMN "version_rera_qr_id" integer;
  ALTER TABLE "payload"."_projects_v" ADD COLUMN "version_order" numeric DEFAULT 0;
  ALTER TABLE "payload"."_projects_v_locales" ADD COLUMN "version_kicker_note" varchar;
  ALTER TABLE "payload"."_projects_v_locales" ADD COLUMN "version_tagline" varchar;
  ALTER TABLE "payload"."_projects_v_locales" ADD COLUMN "version_subtitle" varchar;
  ALTER TABLE "payload"."_projects_v_locales" ADD COLUMN "version_lead" varchar;
  ALTER TABLE "payload"."_projects_v_locales" ADD COLUMN "version_hero_caption" varchar;
  ALTER TABLE "payload"."_projects_v_locales" ADD COLUMN "version_overview_title" varchar;
  ALTER TABLE "payload"."_projects_v_locales" ADD COLUMN "version_overview_body" varchar;
  ALTER TABLE "payload"."_projects_v_locales" ADD COLUMN "version_gallery_note" varchar;
  ALTER TABLE "payload"."_projects_v_locales" ADD COLUMN "version_disclaimer" varchar;
  ALTER TABLE "payload"."projects_rera_registrations" ADD CONSTRAINT "projects_rera_registrations_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."projects_rera_registrations_locales" ADD CONSTRAINT "projects_rera_registrations_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."projects_rera_registrations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."projects_glance" ADD CONSTRAINT "projects_glance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."projects_glance_locales" ADD CONSTRAINT "projects_glance_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."projects_glance"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."projects_gallery" ADD CONSTRAINT "projects_gallery_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."projects_gallery" ADD CONSTRAINT "projects_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."projects_gallery_locales" ADD CONSTRAINT "projects_gallery_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."projects_gallery"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_projects_v_version_rera_registrations" ADD CONSTRAINT "_projects_v_version_rera_registrations_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_projects_v_version_rera_registrations_locales" ADD CONSTRAINT "_projects_v_version_rera_registrations_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_projects_v_version_rera_registrations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_projects_v_version_glance" ADD CONSTRAINT "_projects_v_version_glance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_projects_v_version_glance_locales" ADD CONSTRAINT "_projects_v_version_glance_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_projects_v_version_glance"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_projects_v_version_gallery" ADD CONSTRAINT "_projects_v_version_gallery_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_projects_v_version_gallery" ADD CONSTRAINT "_projects_v_version_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_projects_v_version_gallery_locales" ADD CONSTRAINT "_projects_v_version_gallery_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."_projects_v_version_gallery"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "projects_rera_registrations_order_idx" ON "payload"."projects_rera_registrations" USING btree ("_order");
  CREATE INDEX "projects_rera_registrations_parent_id_idx" ON "payload"."projects_rera_registrations" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "projects_rera_registrations_locales_locale_parent_id_unique" ON "payload"."projects_rera_registrations_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "projects_rera_registrations_locales_parent_id_idx" ON "payload"."projects_rera_registrations_locales" USING btree ("_parent_id");
  CREATE INDEX "projects_glance_order_idx" ON "payload"."projects_glance" USING btree ("_order");
  CREATE INDEX "projects_glance_parent_id_idx" ON "payload"."projects_glance" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "projects_glance_locales_locale_parent_id_unique" ON "payload"."projects_glance_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "projects_glance_locales_parent_id_idx" ON "payload"."projects_glance_locales" USING btree ("_parent_id");
  CREATE INDEX "projects_gallery_order_idx" ON "payload"."projects_gallery" USING btree ("_order");
  CREATE INDEX "projects_gallery_parent_id_idx" ON "payload"."projects_gallery" USING btree ("_parent_id");
  CREATE INDEX "projects_gallery_image_idx" ON "payload"."projects_gallery" USING btree ("image_id");
  CREATE UNIQUE INDEX "projects_gallery_locales_locale_parent_id_unique" ON "payload"."projects_gallery_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "projects_gallery_locales_parent_id_idx" ON "payload"."projects_gallery_locales" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_version_rera_registrations_order_idx" ON "payload"."_projects_v_version_rera_registrations" USING btree ("_order");
  CREATE INDEX "_projects_v_version_rera_registrations_parent_id_idx" ON "payload"."_projects_v_version_rera_registrations" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_projects_v_version_rera_registrations_locales_locale_parent" ON "payload"."_projects_v_version_rera_registrations_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_projects_v_version_rera_registrations_locales_parent_id_idx" ON "payload"."_projects_v_version_rera_registrations_locales" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_version_glance_order_idx" ON "payload"."_projects_v_version_glance" USING btree ("_order");
  CREATE INDEX "_projects_v_version_glance_parent_id_idx" ON "payload"."_projects_v_version_glance" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_projects_v_version_glance_locales_locale_parent_id_unique" ON "payload"."_projects_v_version_glance_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_projects_v_version_glance_locales_parent_id_idx" ON "payload"."_projects_v_version_glance_locales" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_version_gallery_order_idx" ON "payload"."_projects_v_version_gallery" USING btree ("_order");
  CREATE INDEX "_projects_v_version_gallery_parent_id_idx" ON "payload"."_projects_v_version_gallery" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_version_gallery_image_idx" ON "payload"."_projects_v_version_gallery" USING btree ("image_id");
  CREATE UNIQUE INDEX "_projects_v_version_gallery_locales_locale_parent_id_unique" ON "payload"."_projects_v_version_gallery_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_projects_v_version_gallery_locales_parent_id_idx" ON "payload"."_projects_v_version_gallery_locales" USING btree ("_parent_id");
  ALTER TABLE "payload"."projects" ADD CONSTRAINT "projects_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."projects" ADD CONSTRAINT "projects_card_image_id_media_id_fk" FOREIGN KEY ("card_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."projects" ADD CONSTRAINT "projects_brochure_id_downloads_id_fk" FOREIGN KEY ("brochure_id") REFERENCES "payload"."downloads"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."projects" ADD CONSTRAINT "projects_rera_qr_id_media_id_fk" FOREIGN KEY ("rera_qr_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_projects_v" ADD CONSTRAINT "_projects_v_version_hero_image_id_media_id_fk" FOREIGN KEY ("version_hero_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_projects_v" ADD CONSTRAINT "_projects_v_version_card_image_id_media_id_fk" FOREIGN KEY ("version_card_image_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_projects_v" ADD CONSTRAINT "_projects_v_version_brochure_id_downloads_id_fk" FOREIGN KEY ("version_brochure_id") REFERENCES "payload"."downloads"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_projects_v" ADD CONSTRAINT "_projects_v_version_rera_qr_id_media_id_fk" FOREIGN KEY ("version_rera_qr_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "projects_hero_image_idx" ON "payload"."projects" USING btree ("hero_image_id");
  CREATE INDEX "projects_card_image_idx" ON "payload"."projects" USING btree ("card_image_id");
  CREATE INDEX "projects_brochure_idx" ON "payload"."projects" USING btree ("brochure_id");
  CREATE INDEX "projects_rera_rera_qr_idx" ON "payload"."projects" USING btree ("rera_qr_id");
  CREATE INDEX "_projects_v_version_version_hero_image_idx" ON "payload"."_projects_v" USING btree ("version_hero_image_id");
  CREATE INDEX "_projects_v_version_version_card_image_idx" ON "payload"."_projects_v" USING btree ("version_card_image_id");
  CREATE INDEX "_projects_v_version_version_brochure_idx" ON "payload"."_projects_v" USING btree ("version_brochure_id");
  CREATE INDEX "_projects_v_version_rera_version_rera_qr_idx" ON "payload"."_projects_v" USING btree ("version_rera_qr_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."projects_rera_registrations" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."projects_rera_registrations_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."projects_glance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."projects_glance_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."projects_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."projects_gallery_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."_projects_v_version_rera_registrations" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."_projects_v_version_rera_registrations_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."_projects_v_version_glance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."_projects_v_version_glance_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."_projects_v_version_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."_projects_v_version_gallery_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "payload"."projects_rera_registrations" CASCADE;
  DROP TABLE "payload"."projects_rera_registrations_locales" CASCADE;
  DROP TABLE "payload"."projects_glance" CASCADE;
  DROP TABLE "payload"."projects_glance_locales" CASCADE;
  DROP TABLE "payload"."projects_gallery" CASCADE;
  DROP TABLE "payload"."projects_gallery_locales" CASCADE;
  DROP TABLE "payload"."_projects_v_version_rera_registrations" CASCADE;
  DROP TABLE "payload"."_projects_v_version_rera_registrations_locales" CASCADE;
  DROP TABLE "payload"."_projects_v_version_glance" CASCADE;
  DROP TABLE "payload"."_projects_v_version_glance_locales" CASCADE;
  DROP TABLE "payload"."_projects_v_version_gallery" CASCADE;
  DROP TABLE "payload"."_projects_v_version_gallery_locales" CASCADE;
  ALTER TABLE "payload"."projects" DROP CONSTRAINT "projects_hero_image_id_media_id_fk";
  
  ALTER TABLE "payload"."projects" DROP CONSTRAINT "projects_card_image_id_media_id_fk";
  
  ALTER TABLE "payload"."projects" DROP CONSTRAINT "projects_brochure_id_downloads_id_fk";
  
  ALTER TABLE "payload"."projects" DROP CONSTRAINT "projects_rera_qr_id_media_id_fk";
  
  ALTER TABLE "payload"."_projects_v" DROP CONSTRAINT "_projects_v_version_hero_image_id_media_id_fk";
  
  ALTER TABLE "payload"."_projects_v" DROP CONSTRAINT "_projects_v_version_card_image_id_media_id_fk";
  
  ALTER TABLE "payload"."_projects_v" DROP CONSTRAINT "_projects_v_version_brochure_id_downloads_id_fk";
  
  ALTER TABLE "payload"."_projects_v" DROP CONSTRAINT "_projects_v_version_rera_qr_id_media_id_fk";
  
  DROP INDEX "payload"."projects_hero_image_idx";
  DROP INDEX "payload"."projects_card_image_idx";
  DROP INDEX "payload"."projects_brochure_idx";
  DROP INDEX "payload"."projects_rera_rera_qr_idx";
  DROP INDEX "payload"."_projects_v_version_version_hero_image_idx";
  DROP INDEX "payload"."_projects_v_version_version_card_image_idx";
  DROP INDEX "payload"."_projects_v_version_version_brochure_idx";
  DROP INDEX "payload"."_projects_v_version_rera_version_rera_qr_idx";
  ALTER TABLE "payload"."projects" DROP COLUMN "category";
  ALTER TABLE "payload"."projects" DROP COLUMN "hero_image_id";
  ALTER TABLE "payload"."projects" DROP COLUMN "card_image_id";
  ALTER TABLE "payload"."projects" DROP COLUMN "brochure_id";
  ALTER TABLE "payload"."projects" DROP COLUMN "rera_authority";
  ALTER TABLE "payload"."projects" DROP COLUMN "rera_website";
  ALTER TABLE "payload"."projects" DROP COLUMN "rera_qr_id";
  ALTER TABLE "payload"."projects" DROP COLUMN "order";
  ALTER TABLE "payload"."projects_locales" DROP COLUMN "kicker_note";
  ALTER TABLE "payload"."projects_locales" DROP COLUMN "tagline";
  ALTER TABLE "payload"."projects_locales" DROP COLUMN "subtitle";
  ALTER TABLE "payload"."projects_locales" DROP COLUMN "lead";
  ALTER TABLE "payload"."projects_locales" DROP COLUMN "hero_caption";
  ALTER TABLE "payload"."projects_locales" DROP COLUMN "overview_title";
  ALTER TABLE "payload"."projects_locales" DROP COLUMN "overview_body";
  ALTER TABLE "payload"."projects_locales" DROP COLUMN "gallery_note";
  ALTER TABLE "payload"."projects_locales" DROP COLUMN "disclaimer";
  ALTER TABLE "payload"."_projects_v" DROP COLUMN "version_category";
  ALTER TABLE "payload"."_projects_v" DROP COLUMN "version_hero_image_id";
  ALTER TABLE "payload"."_projects_v" DROP COLUMN "version_card_image_id";
  ALTER TABLE "payload"."_projects_v" DROP COLUMN "version_brochure_id";
  ALTER TABLE "payload"."_projects_v" DROP COLUMN "version_rera_authority";
  ALTER TABLE "payload"."_projects_v" DROP COLUMN "version_rera_website";
  ALTER TABLE "payload"."_projects_v" DROP COLUMN "version_rera_qr_id";
  ALTER TABLE "payload"."_projects_v" DROP COLUMN "version_order";
  ALTER TABLE "payload"."_projects_v_locales" DROP COLUMN "version_kicker_note";
  ALTER TABLE "payload"."_projects_v_locales" DROP COLUMN "version_tagline";
  ALTER TABLE "payload"."_projects_v_locales" DROP COLUMN "version_subtitle";
  ALTER TABLE "payload"."_projects_v_locales" DROP COLUMN "version_lead";
  ALTER TABLE "payload"."_projects_v_locales" DROP COLUMN "version_hero_caption";
  ALTER TABLE "payload"."_projects_v_locales" DROP COLUMN "version_overview_title";
  ALTER TABLE "payload"."_projects_v_locales" DROP COLUMN "version_overview_body";
  ALTER TABLE "payload"."_projects_v_locales" DROP COLUMN "version_gallery_note";
  ALTER TABLE "payload"."_projects_v_locales" DROP COLUMN "version_disclaimer";
  DROP TYPE "payload"."enum_projects_glance_icon";
  DROP TYPE "payload"."enum_projects_category";
  DROP TYPE "payload"."enum__projects_v_version_glance_icon";
  DROP TYPE "payload"."enum__projects_v_version_category";`)
}
