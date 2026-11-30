import type { Access, CollectionConfig } from 'payload'
import { canManageCatalog, catalogSlug } from './catalogAccess'

const readServices: Access = ({ req }) => ['admin', 'editor'].includes(req.user?.role || '') ? true : { and: [{ _status: { equals: 'published' } }, { hidden: { not_equals: true } }] }
export const Services: CollectionConfig = {
  slug: 'services', labels: { singular: 'Servicio', plural: 'Servicios' },
  admin: { useAsTitle: 'name', defaultColumns: ['name', '_status', 'sortOrder', 'updatedAt'] },
  access: { read: readServices, create: canManageCatalog, update: canManageCatalog, delete: canManageCatalog },
  versions: { drafts: true, maxPerDoc: 10 },
  fields: [
    { name: 'name', label: 'Nombre del servicio', type: 'text', required: true },
    { name: 'slug', label: 'Identificador', type: 'text', unique: true, required: true, admin: { readOnly: true } },
    { name: 'description', label: 'Descripción', type: 'textarea', required: true },
    { name: 'whatsappMessage', label: 'Mensaje de WhatsApp opcional', type: 'textarea', maxLength: 500, admin: { description: 'Si lo dejas vacío, se enviará un mensaje con el nombre del servicio.' } },
    { name: 'image', label: 'Imagen', type: 'upload', relationTo: 'media' },
    { name: 'sortOrder', label: 'Orden de aparición', type: 'number', defaultValue: 0 },
    { name: 'hidden', label: 'Ocultar servicio', type: 'checkbox', defaultValue: false },
  ],
  hooks: { beforeValidate: [({ data, operation, originalDoc }) => {
    if (!data) return data
    if (operation === 'create' && !data.slug && data.name) data.slug = catalogSlug(data.name)
    if (operation === 'update' && originalDoc?.slug) data.slug = originalDoc.slug
    return data
  }] },
}
