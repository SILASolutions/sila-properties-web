import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."projects_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload"."_projects_v_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "payload"."projects_rels" CASCADE;
  DROP TABLE "payload"."_projects_v_rels" CASCADE;
  ALTER TABLE "payload"."projects" DROP CONSTRAINT "projects_client_id_clients_id_fk";
  
  ALTER TABLE "payload"."projects" DROP CONSTRAINT "projects_sector_id_sectors_id_fk";
  
  ALTER TABLE "payload"."projects" DROP CONSTRAINT "projects_photo_id_media_id_fk";
  
  ALTER TABLE "payload"."projects" DROP CONSTRAINT "projects_case_study_id_insights_id_fk";
  
  ALTER TABLE "payload"."_projects_v" DROP CONSTRAINT "_projects_v_version_client_id_clients_id_fk";
  
  ALTER TABLE "payload"."_projects_v" DROP CONSTRAINT "_projects_v_version_sector_id_sectors_id_fk";
  
  ALTER TABLE "payload"."_projects_v" DROP CONSTRAINT "_projects_v_version_photo_id_media_id_fk";
  
  ALTER TABLE "payload"."_projects_v" DROP CONSTRAINT "_projects_v_version_case_study_id_insights_id_fk";
  
  DROP INDEX "payload"."projects_client_idx";
  DROP INDEX "payload"."projects_sector_idx";
  DROP INDEX "payload"."projects_photo_idx";
  DROP INDEX "payload"."projects_case_study_idx";
  DROP INDEX "payload"."_projects_v_version_version_client_idx";
  DROP INDEX "payload"."_projects_v_version_version_sector_idx";
  DROP INDEX "payload"."_projects_v_version_version_photo_idx";
  DROP INDEX "payload"."_projects_v_version_version_case_study_idx";
  ALTER TABLE "payload"."people_locales" ADD COLUMN "one_liner" varchar;
  ALTER TABLE "payload"."_people_v_locales" ADD COLUMN "version_one_liner" varchar;
  ALTER TABLE "payload"."leads" ADD COLUMN "project_id" integer;
  ALTER TABLE "payload"."leads" ADD COLUMN "profile" varchar;
  ALTER TABLE "payload"."leads" ADD COLUMN "visit_date" timestamp(3) with time zone;
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "project_home" varchar DEFAULT 'Home';
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "project_portfolio" varchar DEFAULT 'Portfolio';
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "project_at_a_glance" varchar DEFAULT 'At a glance';
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "project_overview" varchar DEFAULT 'Overview';
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "project_closer_look" varchar DEFAULT 'A closer look';
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "project_gallery" varchar DEFAULT 'GALLERY';
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "project_gallery_count" varchar DEFAULT '{count} images · {note}';
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "project_gallery_region" varchar DEFAULT 'Gallery, use the arrows to move between images';
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "project_previous_image" varchar DEFAULT 'Previous image';
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "project_next_image" varchar DEFAULT 'Next image';
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "project_counter" varchar DEFAULT '{current} / {total}';
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "project_rera" varchar DEFAULT '{authority} registration: {number}';
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "project_download_brochure" varchar DEFAULT 'Download brochure';
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "project_disclaimer" varchar DEFAULT 'Disclaimer';
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "project_next_project" varchar DEFAULT 'Next project';
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "project_view_project" varchar DEFAULT 'View project';
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "project_all" varchar DEFAULT 'All';
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "project_tab" varchar DEFAULT '{label} ({count})';
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "project_city_residences" varchar DEFAULT 'City Residences';
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "project_second_homes" varchar DEFAULT 'Second Homes';
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "project_workplaces" varchar DEFAULT 'Grade A Workplaces';
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "project_render_to_follow" varchar DEFAULT 'Render to follow';
  ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "project_filters" varchar DEFAULT 'Filter the portfolio';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_project_home" varchar DEFAULT 'Home';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_project_portfolio" varchar DEFAULT 'Portfolio';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_project_at_a_glance" varchar DEFAULT 'At a glance';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_project_overview" varchar DEFAULT 'Overview';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_project_closer_look" varchar DEFAULT 'A closer look';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_project_gallery" varchar DEFAULT 'GALLERY';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_project_gallery_count" varchar DEFAULT '{count} images · {note}';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_project_gallery_region" varchar DEFAULT 'Gallery, use the arrows to move between images';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_project_previous_image" varchar DEFAULT 'Previous image';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_project_next_image" varchar DEFAULT 'Next image';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_project_counter" varchar DEFAULT '{current} / {total}';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_project_rera" varchar DEFAULT '{authority} registration: {number}';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_project_download_brochure" varchar DEFAULT 'Download brochure';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_project_disclaimer" varchar DEFAULT 'Disclaimer';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_project_next_project" varchar DEFAULT 'Next project';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_project_view_project" varchar DEFAULT 'View project';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_project_all" varchar DEFAULT 'All';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_project_tab" varchar DEFAULT '{label} ({count})';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_project_city_residences" varchar DEFAULT 'City Residences';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_project_second_homes" varchar DEFAULT 'Second Homes';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_project_workplaces" varchar DEFAULT 'Grade A Workplaces';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_project_render_to_follow" varchar DEFAULT 'Render to follow';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_project_filters" varchar DEFAULT 'Filter the portfolio';
  ALTER TABLE "payload"."leads" ADD CONSTRAINT "leads_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "payload"."projects"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "leads_project_idx" ON "payload"."leads" USING btree ("project_id");
  ALTER TABLE "payload"."projects" DROP COLUMN "client_id";
  ALTER TABLE "payload"."projects" DROP COLUMN "sector_id";
  ALTER TABLE "payload"."projects" DROP COLUMN "photo_id";
  ALTER TABLE "payload"."projects" DROP COLUMN "case_study_id";
  ALTER TABLE "payload"."projects_locales" DROP COLUMN "summary";
  ALTER TABLE "payload"."_projects_v" DROP COLUMN "version_client_id";
  ALTER TABLE "payload"."_projects_v" DROP COLUMN "version_sector_id";
  ALTER TABLE "payload"."_projects_v" DROP COLUMN "version_photo_id";
  ALTER TABLE "payload"."_projects_v" DROP COLUMN "version_case_study_id";
  ALTER TABLE "payload"."_projects_v_locales" DROP COLUMN "version_summary";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "payload"."projects_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"divisions_id" integer
  );
  
  CREATE TABLE "payload"."_projects_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"divisions_id" integer
  );
  
  ALTER TABLE "payload"."leads" DROP CONSTRAINT "leads_project_id_projects_id_fk";
  
  DROP INDEX "payload"."leads_project_idx";
  ALTER TABLE "payload"."projects" ADD COLUMN "client_id" integer;
  ALTER TABLE "payload"."projects" ADD COLUMN "sector_id" integer;
  ALTER TABLE "payload"."projects" ADD COLUMN "photo_id" integer;
  ALTER TABLE "payload"."projects" ADD COLUMN "case_study_id" integer;
  ALTER TABLE "payload"."projects_locales" ADD COLUMN "summary" varchar;
  ALTER TABLE "payload"."_projects_v" ADD COLUMN "version_client_id" integer;
  ALTER TABLE "payload"."_projects_v" ADD COLUMN "version_sector_id" integer;
  ALTER TABLE "payload"."_projects_v" ADD COLUMN "version_photo_id" integer;
  ALTER TABLE "payload"."_projects_v" ADD COLUMN "version_case_study_id" integer;
  ALTER TABLE "payload"."_projects_v_locales" ADD COLUMN "version_summary" varchar;
  ALTER TABLE "payload"."projects_rels" ADD CONSTRAINT "projects_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."projects_rels" ADD CONSTRAINT "projects_rels_divisions_fk" FOREIGN KEY ("divisions_id") REFERENCES "payload"."divisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_projects_v_rels" ADD CONSTRAINT "_projects_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "payload"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload"."_projects_v_rels" ADD CONSTRAINT "_projects_v_rels_divisions_fk" FOREIGN KEY ("divisions_id") REFERENCES "payload"."divisions"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "projects_rels_order_idx" ON "payload"."projects_rels" USING btree ("order");
  CREATE INDEX "projects_rels_parent_idx" ON "payload"."projects_rels" USING btree ("parent_id");
  CREATE INDEX "projects_rels_path_idx" ON "payload"."projects_rels" USING btree ("path");
  CREATE INDEX "projects_rels_divisions_id_idx" ON "payload"."projects_rels" USING btree ("divisions_id");
  CREATE INDEX "_projects_v_rels_order_idx" ON "payload"."_projects_v_rels" USING btree ("order");
  CREATE INDEX "_projects_v_rels_parent_idx" ON "payload"."_projects_v_rels" USING btree ("parent_id");
  CREATE INDEX "_projects_v_rels_path_idx" ON "payload"."_projects_v_rels" USING btree ("path");
  CREATE INDEX "_projects_v_rels_divisions_id_idx" ON "payload"."_projects_v_rels" USING btree ("divisions_id");
  ALTER TABLE "payload"."projects" ADD CONSTRAINT "projects_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "payload"."clients"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."projects" ADD CONSTRAINT "projects_sector_id_sectors_id_fk" FOREIGN KEY ("sector_id") REFERENCES "payload"."sectors"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."projects" ADD CONSTRAINT "projects_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."projects" ADD CONSTRAINT "projects_case_study_id_insights_id_fk" FOREIGN KEY ("case_study_id") REFERENCES "payload"."insights"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_projects_v" ADD CONSTRAINT "_projects_v_version_client_id_clients_id_fk" FOREIGN KEY ("version_client_id") REFERENCES "payload"."clients"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_projects_v" ADD CONSTRAINT "_projects_v_version_sector_id_sectors_id_fk" FOREIGN KEY ("version_sector_id") REFERENCES "payload"."sectors"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_projects_v" ADD CONSTRAINT "_projects_v_version_photo_id_media_id_fk" FOREIGN KEY ("version_photo_id") REFERENCES "payload"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_projects_v" ADD CONSTRAINT "_projects_v_version_case_study_id_insights_id_fk" FOREIGN KEY ("version_case_study_id") REFERENCES "payload"."insights"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "projects_client_idx" ON "payload"."projects" USING btree ("client_id");
  CREATE INDEX "projects_sector_idx" ON "payload"."projects" USING btree ("sector_id");
  CREATE INDEX "projects_photo_idx" ON "payload"."projects" USING btree ("photo_id");
  CREATE INDEX "projects_case_study_idx" ON "payload"."projects" USING btree ("case_study_id");
  CREATE INDEX "_projects_v_version_version_client_idx" ON "payload"."_projects_v" USING btree ("version_client_id");
  CREATE INDEX "_projects_v_version_version_sector_idx" ON "payload"."_projects_v" USING btree ("version_sector_id");
  CREATE INDEX "_projects_v_version_version_photo_idx" ON "payload"."_projects_v" USING btree ("version_photo_id");
  CREATE INDEX "_projects_v_version_version_case_study_idx" ON "payload"."_projects_v" USING btree ("version_case_study_id");
  ALTER TABLE "payload"."people_locales" DROP COLUMN "one_liner";
  ALTER TABLE "payload"."_people_v_locales" DROP COLUMN "version_one_liner";
  ALTER TABLE "payload"."leads" DROP COLUMN "project_id";
  ALTER TABLE "payload"."leads" DROP COLUMN "profile";
  ALTER TABLE "payload"."leads" DROP COLUMN "visit_date";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "project_home";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "project_portfolio";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "project_at_a_glance";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "project_overview";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "project_closer_look";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "project_gallery";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "project_gallery_count";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "project_gallery_region";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "project_previous_image";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "project_next_image";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "project_counter";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "project_rera";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "project_download_brochure";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "project_disclaimer";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "project_next_project";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "project_view_project";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "project_all";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "project_tab";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "project_city_residences";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "project_second_homes";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "project_workplaces";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "project_render_to_follow";
  ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "project_filters";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_project_home";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_project_portfolio";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_project_at_a_glance";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_project_overview";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_project_closer_look";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_project_gallery";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_project_gallery_count";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_project_gallery_region";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_project_previous_image";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_project_next_image";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_project_counter";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_project_rera";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_project_download_brochure";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_project_disclaimer";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_project_next_project";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_project_view_project";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_project_all";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_project_tab";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_project_city_residences";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_project_second_homes";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_project_workplaces";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_project_render_to_follow";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_project_filters";`)
}
