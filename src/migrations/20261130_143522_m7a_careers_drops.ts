import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."pages_blocks_jobs_list" DROP CONSTRAINT "pages_blocks_jobs_list_division_id_divisions_id_fk";
  
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP CONSTRAINT "_pages_v_blocks_jobs_list_division_id_divisions_id_fk";
  
  DROP INDEX "payload"."pages_blocks_jobs_list_division_idx";
  DROP INDEX "payload"."_pages_v_blocks_jobs_list_division_idx";
  ALTER TABLE "payload"."module_strings_locales" ALTER COLUMN "careers_apply_title" SET DEFAULT 'APPLY FOR
  THIS ROLE';
  ALTER TABLE "payload"."module_strings_locales" ALTER COLUMN "careers_apply_lede" SET DEFAULT 'Tell us about yourself and attach your CV.';
  ALTER TABLE "payload"."module_strings_locales" ALTER COLUMN "careers_name" SET DEFAULT 'Full name';
  ALTER TABLE "payload"."module_strings_locales" ALTER COLUMN "careers_email" SET DEFAULT 'Email address';
  ALTER TABLE "payload"."module_strings_locales" ALTER COLUMN "careers_phone" SET DEFAULT 'Phone number';
  ALTER TABLE "payload"."module_strings_locales" ALTER COLUMN "careers_cv" SET DEFAULT 'Attach your CV';
  ALTER TABLE "payload"."module_strings_locales" ALTER COLUMN "careers_cv_hint" SET DEFAULT 'PDF or DOCX, up to 5 MB';
  ALTER TABLE "payload"."module_strings_locales" ALTER COLUMN "careers_submit" SET DEFAULT 'Send application';
  ALTER TABLE "payload"."_module_strings_v_locales" ALTER COLUMN "version_careers_apply_title" SET DEFAULT 'APPLY FOR
  THIS ROLE';
  ALTER TABLE "payload"."_module_strings_v_locales" ALTER COLUMN "version_careers_apply_lede" SET DEFAULT 'Tell us about yourself and attach your CV.';
  ALTER TABLE "payload"."_module_strings_v_locales" ALTER COLUMN "version_careers_name" SET DEFAULT 'Full name';
  ALTER TABLE "payload"."_module_strings_v_locales" ALTER COLUMN "version_careers_email" SET DEFAULT 'Email address';
  ALTER TABLE "payload"."_module_strings_v_locales" ALTER COLUMN "version_careers_phone" SET DEFAULT 'Phone number';
  ALTER TABLE "payload"."_module_strings_v_locales" ALTER COLUMN "version_careers_cv" SET DEFAULT 'Attach your CV';
  ALTER TABLE "payload"."_module_strings_v_locales" ALTER COLUMN "version_careers_cv_hint" SET DEFAULT 'PDF or DOCX, up to 5 MB';
  ALTER TABLE "payload"."_module_strings_v_locales" ALTER COLUMN "version_careers_submit" SET DEFAULT 'Send application';
  ALTER TABLE "payload"."pages_blocks_jobs_list" DROP COLUMN "division_id";
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP COLUMN "division_id";
  ALTER TABLE "payload"."module_strings_locales" DROP COLUMN "careers_filter_division";
  ALTER TABLE "payload"."module_strings_locales" DROP COLUMN "careers_all_divisions";
  ALTER TABLE "payload"."module_strings_locales" DROP COLUMN "careers_view_role";
  ALTER TABLE "payload"."module_strings_locales" DROP COLUMN "careers_all_roles";
  ALTER TABLE "payload"."module_strings_locales" DROP COLUMN "careers_name_placeholder";
  ALTER TABLE "payload"."module_strings_locales" DROP COLUMN "careers_email_placeholder";
  ALTER TABLE "payload"."module_strings_locales" DROP COLUMN "careers_city_placeholder";
  ALTER TABLE "payload"."module_strings_locales" DROP COLUMN "careers_current_role_placeholder";
  ALTER TABLE "payload"."module_strings_locales" DROP COLUMN "careers_cv_placeholder";
  ALTER TABLE "payload"."_module_strings_v_locales" DROP COLUMN "version_careers_filter_division";
  ALTER TABLE "payload"."_module_strings_v_locales" DROP COLUMN "version_careers_all_divisions";
  ALTER TABLE "payload"."_module_strings_v_locales" DROP COLUMN "version_careers_view_role";
  ALTER TABLE "payload"."_module_strings_v_locales" DROP COLUMN "version_careers_all_roles";
  ALTER TABLE "payload"."_module_strings_v_locales" DROP COLUMN "version_careers_name_placeholder";
  ALTER TABLE "payload"."_module_strings_v_locales" DROP COLUMN "version_careers_email_placeholder";
  ALTER TABLE "payload"."_module_strings_v_locales" DROP COLUMN "version_careers_city_placeholder";
  ALTER TABLE "payload"."_module_strings_v_locales" DROP COLUMN "version_careers_current_role_placeholder";
  ALTER TABLE "payload"."_module_strings_v_locales" DROP COLUMN "version_careers_cv_placeholder";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."module_strings_locales" ALTER COLUMN "careers_apply_title" SET DEFAULT 'APPLY FOR THIS ROLE.';
  ALTER TABLE "payload"."module_strings_locales" ALTER COLUMN "careers_apply_lede" SET DEFAULT 'Tell us about yourself and attach your CV. We read every application.';
  ALTER TABLE "payload"."module_strings_locales" ALTER COLUMN "careers_name" SET DEFAULT 'Name';
  ALTER TABLE "payload"."module_strings_locales" ALTER COLUMN "careers_email" SET DEFAULT 'Email';
  ALTER TABLE "payload"."module_strings_locales" ALTER COLUMN "careers_phone" SET DEFAULT 'Phone';
  ALTER TABLE "payload"."module_strings_locales" ALTER COLUMN "careers_cv" SET DEFAULT 'CV';
  ALTER TABLE "payload"."module_strings_locales" ALTER COLUMN "careers_cv_hint" SET DEFAULT 'PDF or DOCX, up to 5 MB.';
  ALTER TABLE "payload"."module_strings_locales" ALTER COLUMN "careers_submit" SET DEFAULT 'Send Application';
  ALTER TABLE "payload"."_module_strings_v_locales" ALTER COLUMN "version_careers_apply_title" SET DEFAULT 'APPLY FOR THIS ROLE.';
  ALTER TABLE "payload"."_module_strings_v_locales" ALTER COLUMN "version_careers_apply_lede" SET DEFAULT 'Tell us about yourself and attach your CV. We read every application.';
  ALTER TABLE "payload"."_module_strings_v_locales" ALTER COLUMN "version_careers_name" SET DEFAULT 'Name';
  ALTER TABLE "payload"."_module_strings_v_locales" ALTER COLUMN "version_careers_email" SET DEFAULT 'Email';
  ALTER TABLE "payload"."_module_strings_v_locales" ALTER COLUMN "version_careers_phone" SET DEFAULT 'Phone';
  ALTER TABLE "payload"."_module_strings_v_locales" ALTER COLUMN "version_careers_cv" SET DEFAULT 'CV';
  ALTER TABLE "payload"."_module_strings_v_locales" ALTER COLUMN "version_careers_cv_hint" SET DEFAULT 'PDF or DOCX, up to 5 MB.';
  ALTER TABLE "payload"."_module_strings_v_locales" ALTER COLUMN "version_careers_submit" SET DEFAULT 'Send Application';
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD COLUMN "division_id" integer;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD COLUMN "division_id" integer;
  ALTER TABLE "payload"."module_strings_locales" ADD COLUMN "careers_filter_division" varchar DEFAULT 'Division';
  ALTER TABLE "payload"."module_strings_locales" ADD COLUMN "careers_all_divisions" varchar DEFAULT 'All divisions';
  ALTER TABLE "payload"."module_strings_locales" ADD COLUMN "careers_view_role" varchar DEFAULT 'View role';
  ALTER TABLE "payload"."module_strings_locales" ADD COLUMN "careers_all_roles" varchar DEFAULT 'All roles';
  ALTER TABLE "payload"."module_strings_locales" ADD COLUMN "careers_name_placeholder" varchar DEFAULT 'Your name';
  ALTER TABLE "payload"."module_strings_locales" ADD COLUMN "careers_email_placeholder" varchar DEFAULT 'name@email.com';
  ALTER TABLE "payload"."module_strings_locales" ADD COLUMN "careers_city_placeholder" varchar DEFAULT 'Where you live';
  ALTER TABLE "payload"."module_strings_locales" ADD COLUMN "careers_current_role_placeholder" varchar DEFAULT 'Your role and employer';
  ALTER TABLE "payload"."module_strings_locales" ADD COLUMN "careers_cv_placeholder" varchar DEFAULT 'Attach your CV';
  ALTER TABLE "payload"."_module_strings_v_locales" ADD COLUMN "version_careers_filter_division" varchar DEFAULT 'Division';
  ALTER TABLE "payload"."_module_strings_v_locales" ADD COLUMN "version_careers_all_divisions" varchar DEFAULT 'All divisions';
  ALTER TABLE "payload"."_module_strings_v_locales" ADD COLUMN "version_careers_view_role" varchar DEFAULT 'View role';
  ALTER TABLE "payload"."_module_strings_v_locales" ADD COLUMN "version_careers_all_roles" varchar DEFAULT 'All roles';
  ALTER TABLE "payload"."_module_strings_v_locales" ADD COLUMN "version_careers_name_placeholder" varchar DEFAULT 'Your name';
  ALTER TABLE "payload"."_module_strings_v_locales" ADD COLUMN "version_careers_email_placeholder" varchar DEFAULT 'name@email.com';
  ALTER TABLE "payload"."_module_strings_v_locales" ADD COLUMN "version_careers_city_placeholder" varchar DEFAULT 'Where you live';
  ALTER TABLE "payload"."_module_strings_v_locales" ADD COLUMN "version_careers_current_role_placeholder" varchar DEFAULT 'Your role and employer';
  ALTER TABLE "payload"."_module_strings_v_locales" ADD COLUMN "version_careers_cv_placeholder" varchar DEFAULT 'Attach your CV';
  ALTER TABLE "payload"."pages_blocks_jobs_list" ADD CONSTRAINT "pages_blocks_jobs_list_division_id_divisions_id_fk" FOREIGN KEY ("division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD CONSTRAINT "_pages_v_blocks_jobs_list_division_id_divisions_id_fk" FOREIGN KEY ("division_id") REFERENCES "payload"."divisions"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_blocks_jobs_list_division_idx" ON "payload"."pages_blocks_jobs_list" USING btree ("division_id");
  CREATE INDEX "_pages_v_blocks_jobs_list_division_idx" ON "payload"."_pages_v_blocks_jobs_list" USING btree ("division_id");`)
}
