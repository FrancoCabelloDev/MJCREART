import type { GlobalConfig } from 'payload'

export const ContactSettings: GlobalConfig = {
  slug: 'contact-settings', label: 'Notificaciones de consultas',
  access: { read: ({ req }) => req.user?.role === 'admin', update: ({ req }) => req.user?.role === 'admin' },
  fields: [{ name: 'recipient', label: 'Correo destinatario', type: 'email', admin: {
    description: 'Opcional. Para enviar notificaciones también se debe configurar el proveedor de correo en el servidor.',
  } }],
}
