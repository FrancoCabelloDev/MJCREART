import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`services\` ADD \`whatsapp_message\` text;`)
  await db.run(sql`ALTER TABLE \`_services_v\` ADD \`version_whatsapp_message\` text;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`services\` DROP COLUMN \`whatsapp_message\`;`)
  await db.run(sql`ALTER TABLE \`_services_v\` DROP COLUMN \`version_whatsapp_message\`;`)
}
