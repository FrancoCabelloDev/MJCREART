import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { r2Storage } from '@payloadcms/storage-r2'
import { buildConfig } from 'payload'
import { es } from '@payloadcms/translations/languages/es'
import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Categories } from './collections/Categories'
import { Technologies } from './collections/Technologies'
import { Products } from './collections/Products'
import { Services } from './collections/Services'
import { Company } from './globals/Company'
import { Inquiries } from './collections/Inquiries'
import { ContactSettings } from './globals/ContactSettings'

type PayloadStorageBucket = Parameters<typeof r2Storage>[0]['bucket']
type PostgresDriver = Parameters<typeof postgresAdapter>[0]['pg']

const dir = path.dirname(fileURLToPath(import.meta.url))

export function createPayloadConfig({ bucket, connectionString, postgresDriver, secret }: {
  bucket: PayloadStorageBucket
  connectionString?: string
  postgresDriver?: PostgresDriver
  secret: string
}) {
  return buildConfig({
    secret,
    i18n: { fallbackLanguage: 'es', supportedLanguages: { es } },
    admin: { user: Users.slug, importMap: { baseDir: dir } },
    // Do not log password-reset links while no real mail service is configured.
    email: () => ({
      name: 'correo-no-configurado', defaultFromAddress: 'no-reply@example.invalid', defaultFromName: 'MJ CREART',
      sendEmail: async () => { throw new Error('El envío de correo aún no está configurado.') },
    }),
    upload: { requestSizeLimit: 20 * 1024 * 1024, responseOnLimit: 'La imagen es demasiado grande. El límite es de 20 MB por carga.' },
    collections: [Users, Media, Categories, Technologies, Products, Services, Inquiries],
    globals: [Company, ContactSettings],
    db: postgresAdapter({
      migrationDir: path.resolve(dir, 'migrations'),
      disableCreateDatabase: true,
      push: false,
      pool: { connectionString, connectionTimeoutMillis: 5000 },
      pg: postgresDriver,
    }),
    plugins: [r2Storage({ bucket, collections: { media: true } })],
    typescript: { outputFile: path.resolve(dir, 'payload-types.ts') },
  })
}
