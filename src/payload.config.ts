import path from 'node:path'
import fs from 'node:fs'
import { r2Storage } from '@payloadcms/storage-r2'
import { getCloudflareContext } from '@opennextjs/cloudflare'
import { createPayloadConfig } from './createPayloadConfig'
import { workerPostgres } from './workerPostgres'

const isCLI = process.argv.some((value) => {
  try {
    const resolved = fs.realpathSync(value)
    return resolved.endsWith(path.join('payload', 'bin.js')) || resolved.endsWith(path.join('next', 'dist', 'bin', 'next'))
  } catch { return false }
})
const isBuild = process.env.NEXT_PHASE === 'phase-production-build'
const isNode = isCLI || isBuild || process.env.NODE_ENV !== 'production'
const connectionString = isBuild
  ? 'postgresql://build@127.0.0.1:1/mjcreart_build'
  : process.env.DATABASE_URL?.trim()
if (isNode && !connectionString) throw new Error('Configura DATABASE_URL para conectar Payload a PostgreSQL.')

const localStateDir = process.env.PAYLOAD_LOCAL_STATE_DIR
const cloudflare = isNode
  ? await import(/* webpackIgnore: true */ `${'__wrangler'.replaceAll('_', '')}`).then(({ getPlatformProxy }) => getPlatformProxy({
      // Next's build workers must not open the same local R2 store concurrently.
      persist: isBuild ? false : localStateDir ? { path: localStateDir } : undefined,
      remoteBindings: false,
      envFiles: [],
    }))
  : await getCloudflareContext({ async: true })
const { R2 } = cloudflare.env as { R2: Parameters<typeof r2Storage>[0]['bucket'] }

export default createPayloadConfig({
  bucket: R2,
  connectionString,
  postgresDriver: isNode ? undefined : workerPostgres,
  secret: isBuild ? 'mjcreart-build-only-secret' : process.env.PAYLOAD_SECRET || '',
})
