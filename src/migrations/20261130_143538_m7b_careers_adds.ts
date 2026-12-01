import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."pages_blocks_jobs_list" ADD COLUMN "filters" boolean DEFAULT false;
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" ADD COLUMN "filters" boolean DEFAULT false;
  ALTER TABLE "payload"."jobs_locales" ADD COLUMN "team" varchar;
  ALTER TABLE "payload"."module_strings_locales" ADD COLUMN "careers_filter_team" varchar DEFAULT 'Team';
  ALTER TABLE "payload"."module_strings_locales" ADD COLUMN "careers_all_teams" varchar DEFAULT 'All teams';
  ALTER TABLE "payload"."module_strings_locales" ADD COLUMN "careers_apply" varchar DEFAULT 'Apply';
  ALTER TABLE "payload"."module_strings_locales" ADD COLUMN "careers_careers" varchar DEFAULT 'Careers';
  ALTER TABLE "payload"."_module_strings_v_locales" ADD COLUMN "version_careers_filter_team" varchar DEFAULT 'Team';
  ALTER TABLE "payload"."_module_strings_v_locales" ADD COLUMN "version_careers_all_teams" varchar DEFAULT 'All teams';
  ALTER TABLE "payload"."_module_strings_v_locales" ADD COLUMN "version_careers_apply" varchar DEFAULT 'Apply';
  ALTER TABLE "payload"."_module_strings_v_locales" ADD COLUMN "version_careers_careers" varchar DEFAULT 'Careers';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."pages_blocks_jobs_list" DROP COLUMN "filters";
  ALTER TABLE "payload"."_pages_v_blocks_jobs_list" DROP COLUMN "filters";
  ALTER TABLE "payload"."jobs_locales" DROP COLUMN "team";
  ALTER TABLE "payload"."module_strings_locales" DROP COLUMN "careers_filter_team";
  ALTER TABLE "payload"."module_strings_locales" DROP COLUMN "careers_all_teams";
  ALTER TABLE "payload"."module_strings_locales" DROP COLUMN "careers_apply";
  ALTER TABLE "payload"."module_strings_locales" DROP COLUMN "careers_careers";
  ALTER TABLE "payload"."_module_strings_v_locales" DROP COLUMN "version_careers_filter_team";
  ALTER TABLE "payload"."_module_strings_v_locales" DROP COLUMN "version_careers_all_teams";
  ALTER TABLE "payload"."_module_strings_v_locales" DROP COLUMN "version_careers_apply";
  ALTER TABLE "payload"."_module_strings_v_locales" DROP COLUMN "version_careers_careers";`)
}
