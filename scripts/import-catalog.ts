import { getPayload } from 'payload'
import config from '../src/payload.config'
import { assertLocalImport } from './assert-local-import'
import { importCatalog } from './seed-catalog'

assertLocalImport()
const payload = await getPayload({ config })
try {
  await importCatalog(payload)
} finally {
  await payload.destroy()
}
