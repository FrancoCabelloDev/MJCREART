import { APIError, type CollectionConfig } from 'payload'
import { canManageCatalog, catalogSlug } from './catalogAccess'

export const Categories: CollectionConfig = {
  slug: 'categories', labels: { singular: 'Categoría', plural: 'Categorías' },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'slug'] },
  access: { read: () => true, create: canManageCatalog, update: canManageCatalog, delete: canManageCatalog },
  fields: [
    { name: 'name', label: 'Nombre', type: 'text', required: true, unique: true },
    { name: 'slug', label: 'Identificador del enlace', type: 'text', required: true, unique: true, admin: { description: 'Se genera a partir del nombre. Evita cambiarlo si la categoría ya tiene enlaces.' } },
  ],
  hooks: { beforeValidate: [({ data, operation, originalDoc }) => {
    if (operation === 'create' && data && !data.slug && data.name) data.slug = catalogSlug(data.name)
    if (operation === 'update' && data?.slug && originalDoc?.slug && data.slug !== originalDoc.slug) throw new APIError('El enlace de la categoría no se puede cambiar.', 400)
    return data
  }], beforeDelete: [async ({ id, req }) => {
    const products = await req.payload.count({ collection: 'products', where: { categories: { equals: id } }, overrideAccess: true, req })
    if (products.totalDocs) throw new APIError('Esta categoría está asignada a productos. Retírala de esos productos antes de eliminarla.', 400)
  }] },
}
