import { APIError, type Access, type CollectionConfig } from 'payload'
import { canManageCatalog, catalogSlug } from './catalogAccess'

const readProducts: Access = ({ req }) => ['admin', 'editor'].includes(req.user?.role || '')
  ? true : { and: [{ _status: { equals: 'published' } }, { archived: { not_equals: true } }] }

export const Products: CollectionConfig = {
  slug: 'products', labels: { singular: 'Producto', plural: 'Productos e insumos' },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'code', 'stock', '_status', 'updatedAt'] },
  access: { read: readProducts, create: canManageCatalog, update: canManageCatalog, delete: canManageCatalog },
  versions: { drafts: true, maxPerDoc: 10 },
  fields: [
    { name: 'name', label: 'Nombre del producto', type: 'text', required: true },
    { name: 'slug', label: 'Enlace del producto', type: 'text', required: true, unique: true, admin: { readOnly: true, description: 'Se genera al crear el producto y se conserva para que los enlaces no se rompan.' } },
    { name: 'code', label: 'Código', type: 'text', unique: true, admin: { description: 'Opcional hasta conocer el código real. Se incluirá en la consulta por WhatsApp.' } },
    { name: 'brand', label: 'Marca', type: 'text' },
    { name: 'model', label: 'Modelo', type: 'text' },
    { name: 'categories', label: 'Categorías', type: 'relationship', relationTo: 'categories', hasMany: true, required: true },
    { name: 'technology', label: 'Tecnología o grupo', type: 'relationship', relationTo: 'technologies', required: true },
    { name: 'description', label: 'Descripción', type: 'textarea', required: true },
    { name: 'spec', label: 'Características resumidas', type: 'text' },
    { name: 'stock', label: 'Cantidad en stock', type: 'number', min: 0, validate: (value) => value == null || (Number.isSafeInteger(value) && value >= 0) || 'Ingresa un número entero mayor o igual a cero.', admin: { description: 'Déjalo vacío si no conoces la cantidad; cero indica agotado.' } },
    { name: 'price', label: 'Precio opcional en soles', type: 'number', min: 0 },
    { name: 'image', label: 'Imagen principal', type: 'upload', relationTo: 'media' },
    { name: 'gallery', label: 'Imágenes adicionales', type: 'array', fields: [{ name: 'image', label: 'Imagen', type: 'upload', relationTo: 'media', required: true }] },
    { name: 'featured', label: 'Destacar en inicio', type: 'checkbox', defaultValue: false },
    { name: 'sortOrder', label: 'Orden de aparición', type: 'number', defaultValue: 0 },
    { name: 'archived', label: 'Ocultar producto', type: 'checkbox', defaultValue: false, admin: { description: 'Oculta el producto del catálogo sin borrarlo.' } },
  ],
  hooks: { beforeValidate: [({ data, operation, originalDoc }) => {
    if (!data) return data
    if (operation === 'create' && !data.slug && data.name) data.slug = catalogSlug(data.name)
    if (operation === 'update' && data.slug && originalDoc?.slug && data.slug !== originalDoc.slug) throw new APIError('El enlace del producto no se puede cambiar.', 400)
    if (typeof data.code === 'string') data.code = data.code.trim().toUpperCase() || null
    return data
  }] },
}
