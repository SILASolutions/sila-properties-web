import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."ui_strings_locales" ADD COLUMN "project_gallery_count_one" varchar DEFAULT '1 image · {note}';
  ALTER TABLE "payload"."_ui_strings_v_locales" ADD COLUMN "version_project_gallery_count_one" varchar DEFAULT '1 image · {note}';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload"."ui_strings_locales" DROP COLUMN "project_gallery_count_one";
  ALTER TABLE "payload"."_ui_strings_v_locales" DROP COLUMN "version_project_gallery_count_one";`)
}
