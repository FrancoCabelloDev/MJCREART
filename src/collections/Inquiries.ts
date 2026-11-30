import type { CollectionConfig } from 'payload'

const staff = (role?: string) => role === 'admin' || role === 'editor'

export const Inquiries: CollectionConfig = {
  slug: 'inquiries', labels: { singular: 'Consulta', plural: 'Consultas' },
  admin: { useAsTitle: 'subject', defaultColumns: ['subject', 'name', 'email', 'status', 'createdAt'] },
  access: {
    read: ({ req }) => staff(req.user?.role),
    create: () => false,
    update: ({ req }) => staff(req.user?.role),
    delete: ({ req }) => req.user?.role === 'admin',
  },
  fields: [
    { name: 'name', label: 'Nombre', type: 'text', required: true, maxLength: 100, access: { update: () => false }, admin: { readOnly: true } },
    { name: 'email', label: 'Correo electrónico', type: 'email', required: true, access: { update: () => false }, admin: { readOnly: true } },
    { name: 'subject', label: 'Asunto', type: 'text', required: true, maxLength: 150, access: { update: () => false }, admin: { readOnly: true } },
    { name: 'message', label: 'Mensaje', type: 'textarea', required: true, maxLength: 1500, access: { update: () => false }, admin: { readOnly: true } },
    { name: 'status', label: 'Estado', type: 'select', required: true, defaultValue: 'new', options: [
      { label: 'Nueva', value: 'new' }, { label: 'En atención', value: 'in_progress' }, { label: 'Atendida', value: 'done' },
    ] },
    { name: 'notificationStatus', label: 'Notificación por correo', type: 'select', defaultValue: 'not_configured',
      options: [{ label: 'No configurada', value: 'not_configured' }, { label: 'Enviada al proveedor', value: 'sent' }, { label: 'Error al enviar', value: 'failed' }],
      access: { create: () => false, update: () => false }, admin: { readOnly: true, description: 'El estado indica si el proveedor aceptó la notificación; no confirma su entrega.' } },
    { name: 'ipHash', type: 'text', index: true, access: { read: () => false, create: () => false, update: () => false }, admin: { hidden: true } },
  ],
}
