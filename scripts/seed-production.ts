import pg from 'pg'
import { getPayload, type Payload } from 'payload'
import { createPayloadConfig } from '../src/createPayloadConfig'
import { createWranglerUploadBucket } from './wrangler-upload-bucket'
import { importCatalog } from './seed-catalog'
import { importCompany } from './seed-company'

const bucketName = process.env.PAYLOAD_R2_SEED_BUCKET
if (process.env.NODE_ENV !== 'production' || !bucketName) {
  throw new Error('Ejecuta npm run payload:seed:production para usar la base y el bucket de producción.')
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 5000 })
let payload: Payload | undefined
try {
  await client.connect()
  const { rows } = await client.query('SELECT pg_try_advisory_lock(726395231) AS acquired')
  if (!rows[0]?.acquired) throw new Error('Ya hay otra carga inicial en curso.')

  payload = await getPayload({
    config: createPayloadConfig({
      bucket: createWranglerUploadBucket(bucketName),
      connectionString: process.env.DATABASE_URL,
      secret: process.env.PAYLOAD_SECRET || '',
    }),
    disableOnInit: true,
  })
  const users = await payload.count({ collection: 'users', overrideAccess: true })
  if (users.totalDocs === 0) {
    const email = process.env.PAYLOAD_ADMIN_EMAIL?.trim()
    const password = process.env.PAYLOAD_ADMIN_PASSWORD
    if (!email || !password || password.length < 12) {
      throw new Error('Para crear el primer administrador, agrega su correo y una contraseña de al menos 12 caracteres a .env.deploy.')
    }
    process.env.ALLOW_FIRST_ADMIN_SETUP = 'true'
    try {
      await payload.create({ collection: 'users', overrideAccess: true, data: { email, password, role: 'admin' } })
      console.log('Administrador inicial creado.')
    } finally {
      delete process.env.ALLOW_FIRST_ADMIN_SETUP
    }
  }
  await importCatalog(payload)
  await importCompany(payload)
} finally {
  try {
    await payload?.destroy()
  } finally {
    await client.end()
  }
}
