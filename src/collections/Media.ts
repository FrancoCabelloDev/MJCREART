import type { CollectionConfig } from 'payload'

const canEdit = (role: string | undefined) => role === 'admin' || role === 'editor'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Imagen', plural: 'Imágenes' },
  admin: { useAsTitle: 'alt', defaultColumns: ['thumbnail', 'alt', 'filename', 'updatedAt'] },
  access: {
    read: () => true,
    create: ({ req }) => canEdit(req.user?.role),
    update: ({ req }) => canEdit(req.user?.role),
    delete: ({ req }) => canEdit(req.user?.role),
  },
  upload: { mimeTypes: ['image/jpeg', 'image/png', 'image/webp'], pasteURL: false },
  fields: [{ name: 'alt', type: 'text', label: 'Descripción de la imagen', required: true, maxLength: 200,
    admin: { description: 'Describe brevemente lo que aparece en la imagen para las personas que usan lectores de pantalla.' } },
    { name: 'migrationKey', type: 'text', unique: true, admin: { hidden: true } }],
}
