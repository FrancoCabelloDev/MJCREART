import path from 'node:path'
import { getPayload } from 'payload'
import config from '../src/payload.config'
import { products, slugify } from '../src/features/catalog/products'

// Only use this importer with the local Wrangler D1/R2 bindings.
if (process.env.NODE_ENV === 'production') throw new Error('La importación está limitada al entorno local. Prepara una migración específica antes de usar datos de producción.')

const payload = await getPayload({ config })
const count = { categories: 0, technologies: 0, images: 0, products: 0, existing: 0 }

async function getOrCreate(collection: 'categories' | 'technologies', name: string, slug: string) {
  const existing = await payload.find({ collection, where: { slug: { equals: slug } }, limit: 1, overrideAccess: true })
  if (existing.docs[0]) return existing.docs[0].id
  const created = await payload.create({ collection, data: { name, slug }, overrideAccess: true })
  count[collection]++
  return created.id
}

try {
  const categories = {
    impresoras: await getOrCreate('categories', 'Impresoras', 'impresoras'),
    insumos: await getOrCreate('categories', 'Insumos', 'insumos'),
    otros: await getOrCreate('categories', 'Otros equipos', 'otros'),
  }
  for (const [index, product] of products.entries()) {
    const existing = await payload.find({ collection: 'products', where: { slug: { equals: product.slug } }, draft: true, limit: 1, overrideAccess: true })
    if (existing.docs.length) { count.existing++; continue }
    const technology = await getOrCreate('technologies', product.group, slugify(product.group))
    let image: number | undefined
    if (product.image) {
      const key = `legacy:${product.image}`
      const prior = await payload.find({ collection: 'media', where: { migrationKey: { equals: key } }, limit: 1, overrideAccess: true })
      if (prior.docs[0]) image = prior.docs[0].id
      else {
        const created = await payload.create({ collection: 'media', data: { alt: product.name, migrationKey: key }, filePath: path.join(process.cwd(), 'public', product.image.replace(/^\/+/, '')), overrideAccess: true })
        image = created.id
        count.images++
      }
    }
    await payload.create({ collection: 'products', overrideAccess: true, draft: false, data: {
      name: product.name, slug: product.slug,
      categories: product.category === 'otros' ? [categories.otros, categories.impresoras] : [categories[product.category]],
      technology, description: product.description, spec: product.spec, image,
      featured: product.name === 'ERKO EK-6002 TX PLUS', sortOrder: index, _status: 'published',
    } })
    count.products++
  }
  console.log('Importación local finalizada:', count)
} finally {
  await payload.destroy()
}
