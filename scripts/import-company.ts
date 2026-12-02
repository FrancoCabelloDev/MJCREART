import { getPayload } from 'payload'
import config from '../src/payload.config'
import { assertLocalImport } from './assert-local-import'
import { importCompany } from './seed-company'

assertLocalImport()
const payload = await getPayload({ config })
try {
  await importCompany(payload)
} finally {
  await payload.destroy()
}
