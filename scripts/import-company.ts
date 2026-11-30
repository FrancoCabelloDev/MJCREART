import path from 'node:path'
import { getPayload } from 'payload'
import config from '../src/payload.config'
import { services } from '../src/features/home/data/content'
import { catalogSlug } from '../src/collections/catalogAccess'

if (process.env.NODE_ENV === 'production') throw new Error('La importación está limitada al entorno local.')
const payload = await getPayload({ config })
const files = ['servicio-diseno.webp', 'servicio-sublimacion.webp', 'servicio-dtf.webp', 'servicio-laser.webp']
let images = 0, imported = 0, existing = 0
async function image(filename: string, alt: string) {
  const key = `legacy:src/assets/images/${filename}`
  const found = await payload.find({ collection: 'media', where: { migrationKey: { equals: key } }, limit: 1, overrideAccess: true })
  if (found.docs[0]) return found.docs[0].id
  const uploaded = await payload.create({ collection: 'media', data: { alt, migrationKey: key }, filePath: path.join(process.cwd(), 'src', 'assets', 'images', filename), overrideAccess: true })
  images++
  return uploaded.id
}
try {
  for (const [index, [name, description]] of services.entries()) {
    const slug = catalogSlug(name)
    const prior = await payload.find({ collection: 'services', where: { slug: { equals: slug } }, draft: true, limit: 1, overrideAccess: true })
    if (prior.docs.length) { existing++; continue }
    const picture = await image(files[index], name)
    await payload.create({ collection: 'services', data: { name, slug, description, image: picture, sortOrder: index, _status: 'published' }, draft: false, overrideAccess: true })
    imported++
  }
  const company = await payload.findGlobal({ slug: 'company', overrideAccess: true })
  if (!company.legacyImported) {
    const logo = company.logo || await image('logo-mj-creart.webp', 'Logo de MJ CREART')
    const heroImage = company.heroImage || await image('banner-textil.webp', 'Maquinaria de impresión textil')
    await payload.updateGlobal({ slug: 'company', data: { logo: typeof logo === 'object' ? logo.id : logo, heroImage: typeof heroImage === 'object' ? heroImage.id : heroImage, legacyImported: true }, overrideAccess: true })
  }
  console.log('Importación local de empresa:', { imported, existing, images })
} finally { await payload.destroy() }
