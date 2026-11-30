import { withPayload } from '@payloadcms/next/withPayload'

const previewHost = process.env.DEV_PREVIEW_HOST?.trim().toLowerCase()
const allowedDevOrigins = ['127.0.0.1']

if (previewHost && /^[a-z0-9-]+\.trycloudflare\.com$/.test(previewHost)) {
  allowedDevOrigins.push(previewHost)
}

export default withPayload({ allowedDevOrigins })
