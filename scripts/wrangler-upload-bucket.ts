import { spawnSync } from 'node:child_process'
import type { r2Storage } from '@payloadcms/storage-r2'

type SeedBucket = Parameters<typeof r2Storage>[0]['bucket']

export function createWranglerUploadBucket(bucketName: string): SeedBucket {
  const env = { ...process.env }
  // Wrangler authenticates to Cloudflare. It does not need the database or Payload credentials.
  delete env.DATABASE_URL
  delete env.PAYLOAD_SECRET
  delete env.PAYLOAD_ADMIN_EMAIL
  delete env.PAYLOAD_ADMIN_PASSWORD

  function uploadOnly(): never {
    throw new Error('El adaptador de carga inicial solo admite subir imágenes a R2.')
  }

  return {
    async put(key, value, options?: { httpMetadata?: { contentType?: string } }) {
      if (!(value instanceof Blob) && !ArrayBuffer.isView(value) && !(value instanceof ArrayBuffer)) {
        throw new Error('El importador esperaba los bytes de una imagen.')
      }
      const input = value instanceof Blob ? Buffer.from(await value.arrayBuffer())
        : ArrayBuffer.isView(value) ? Buffer.from(value.buffer, value.byteOffset, value.byteLength)
          : Buffer.from(value)
      const mimeType = options?.httpMetadata?.contentType
      const args = [
        'node_modules/wrangler/bin/wrangler.js',
        'r2', 'object', 'put', bucketName + '/' + key,
        '--remote', '--pipe', '--config', 'wrangler.production.json',
        ...(mimeType ? ['--content-type', mimeType] : []),
      ]
      const result = spawnSync(process.execPath, args, { env, input, stdio: ['pipe', 'inherit', 'inherit'] })
      if (result.error) throw result.error
      if (result.status !== 0) throw new Error('Wrangler no pudo subir la imagen a R2: ' + key)
    },
    delete: uploadOnly,
    get: uploadOnly,
    head: uploadOnly,
    list: uploadOnly,
    createMultipartUpload: uploadOnly,
    resumeMultipartUpload: uploadOnly,
  }
}
