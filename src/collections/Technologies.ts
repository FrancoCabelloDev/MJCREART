import { APIError, type CollectionConfig } from 'payload'
import { canManageCatalog, catalogSlug } from './catalogAccess'

export const Technologies: CollectionConfig = {
  slug: 'technologies', labels: { singular: 'Tecnología o grupo', plural: 'Tecnologías y grupos' },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'slug'] },
  access: { read: () => true, create: canManageCatalog, update: canManageCatalog, delete: canManageCatalog },
  fields: [
    { name: 'name', label: 'Nombre', type: 'text', required: true, unique: true },
    { name: 'slug', label: 'Identificador del enlace', type: 'text', required: true, unique: true, admin: { description: 'Se genera a partir del nombre. Evita cambiarlo si ya está en uso.' } },
  ],
  hooks: { beforeValidate: [({ data, operation, originalDoc }) => {
    if (operation === 'create' && data && !data.slug && data.name) data.slug = catalogSlug(data.name)
    if (operation === 'update' && data?.slug && originalDoc?.slug && data.slug !== originalDoc.slug) throw new APIError('El enlace de la tecnología no se puede cambiar.', 400)
    return data
  }], beforeDelete: [async ({ id, req }) => {
    const products = await req.payload.count({ collection: 'products', where: { technology: { equals: id } }, overrideAccess: true, req })
    if (products.totalDocs) throw new APIError('Esta tecnología está asignada a productos. Retírala de esos productos antes de eliminarla.', 400)
  }] },
}
