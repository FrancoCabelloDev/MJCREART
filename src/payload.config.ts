import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { sqliteD1Adapter } from '@payloadcms/db-d1-sqlite'
import { r2Storage } from '@payloadcms/storage-r2'
import { getCloudflareContext } from '@opennextjs/cloudflare'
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

const dir = path.dirname(fileURLToPath(import.meta.url))
const isCLI = process.argv.some((value) => {
  try {
    const resolved = fs.realpathSync(value)
    return resolved.endsWith(path.join('payload', 'bin.js')) || resolved.endsWith(path.join('next', 'dist', 'bin', 'next'))
  } catch { return false }
})
const cloudflare = isCLI || process.env.NODE_ENV !== 'production'
  ? await import(/* webpackIgnore: true */ `${'__wrangler'.replaceAll('_', '')}`).then(({ getPlatformProxy }) => getPlatformProxy({
      ...(process.env.PAYLOAD_LOCAL_STATE_DIR ? { persist: { path: process.env.PAYLOAD_LOCAL_STATE_DIR } } : {}),
    }))
  : await getCloudflareContext({ async: true })
const env = cloudflare.env as { D1: Parameters<typeof sqliteD1Adapter>[0]["binding"]; R2: Parameters<typeof r2Storage>[0]["bucket"] }
export default buildConfig({
  secret: process.env.PAYLOAD_SECRET || '',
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
  db: sqliteD1Adapter({ binding: env.D1 }),
  plugins: [r2Storage({ bucket: env.R2, collections: { media: true } })],
  typescript: { outputFile: path.resolve(dir, 'payload-types.ts') },
})
