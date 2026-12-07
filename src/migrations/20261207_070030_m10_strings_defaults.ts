import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."ui_strings_locales" ALTER COLUMN "not_found_title" SET DEFAULT 'THIS PAGE MOVED ON';
  ALTER TABLE "payload"."_ui_strings_v_locales" ALTER COLUMN "version_not_found_title" SET DEFAULT 'THIS PAGE MOVED ON';
  ALTER TABLE "payload"."module_strings_locales" ALTER COLUMN "search_title" SET DEFAULT 'SEARCH THE SITE';
  ALTER TABLE "payload"."_module_strings_v_locales" ALTER COLUMN "version_search_title" SET DEFAULT 'SEARCH THE SITE';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."ui_strings_locales" ALTER COLUMN "not_found_title" SET DEFAULT 'THIS PAGE MOVED ON.';
  ALTER TABLE "payload"."_ui_strings_v_locales" ALTER COLUMN "version_not_found_title" SET DEFAULT 'THIS PAGE MOVED ON.';
  ALTER TABLE "payload"."module_strings_locales" ALTER COLUMN "search_title" SET DEFAULT 'SEARCH THE SITE.';
  ALTER TABLE "payload"."_module_strings_v_locales" ALTER COLUMN "version_search_title" SET DEFAULT 'SEARCH THE SITE.';`)
}
