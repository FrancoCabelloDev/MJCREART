import 'server-only'
import { getPayload } from 'payload'
import config from '@payload-config'
import type { Media } from '../../payload-types'
import type { PublicImage } from '../catalog/publicProduct'
import type { PublicCompany, PublicService } from './publicCompany'

function image(value: number | Media | null | undefined): PublicImage | null {
  return value && typeof value === 'object' && value.url ? { url: value.url, alt: value.alt } : null
}
export async function getPublicCompany(): Promise<PublicCompany> {
  const payload = await getPayload({ config })
  const { id: _id, legacyImported: _legacy, createdAt: _created, updatedAt: _updated, logo, heroImage, ...company } = await payload.findGlobal({ slug: 'company', depth: 1, overrideAccess: false })
  return { ...company, logo: image(logo), heroImage: image(heroImage) }
}
export async function getPublicServices(): Promise<PublicService[]> {
  const payload = await getPayload({ config })
  const result = await payload.find({ collection: 'services', depth: 1, pagination: false, sort: 'sortOrder', overrideAccess: false })
  return result.docs.map(service => ({ slug: service.slug, name: service.name, description: service.description, whatsappMessage: service.whatsappMessage ?? null, image: image(service.image) }))
}
