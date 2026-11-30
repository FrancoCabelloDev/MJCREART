import 'server-only'
import { getPayload } from 'payload'
import config from '@payload-config'
import type { Media, Product } from '../../payload-types'
import type { PublicImage, PublicProduct } from './publicProduct'

function imageValue(value: number | Media | null | undefined): PublicImage | null {
  return value && typeof value === 'object' && value.url ? { url: value.url, alt: value.alt } : null
}
function toPublicProduct(product: Product): PublicProduct {
  const group = typeof product.technology === 'object' ? product.technology : null
  return {
    slug: product.slug, name: product.name, code: product.code ?? null,
    categories: (product.categories || []).filter((category) => typeof category === 'object').map(category => ({ name: category.name, slug: category.slug })),
    group: group?.name || '', groupSlug: group?.slug || '', description: product.description, spec: product.spec ?? null,
    stock: product.stock ?? null, price: product.price ?? null, image: imageValue(product.image),
    gallery: (product.gallery || []).map(item => imageValue(item.image)).filter((image): image is PublicImage => image !== null),
    featured: Boolean(product.featured),
  }
}
export async function getPublicCatalog() {
  const payload = await getPayload({ config })
  // Local API bypasses access checks by default; public reads must explicitly enforce them.
  const [products, categories] = await Promise.all([
    payload.find({ collection: 'products', overrideAccess: false, depth: 1, pagination: false, sort: 'sortOrder' }),
    payload.find({ collection: 'categories', overrideAccess: false, pagination: false, sort: 'name' }),
  ])
  return { products: products.docs.map(toPublicProduct), categories: categories.docs.map(({ name, slug }) => ({ name, slug })) }
}
