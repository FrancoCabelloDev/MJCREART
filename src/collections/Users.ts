import { APIError, type CollectionConfig } from 'payload'

const isAdmin = (user: { role?: string } | null | undefined) => user?.role === 'admin'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Usuario', plural: 'Usuarios' },
  auth: { maxLoginAttempts: 5, lockTime: 15 * 60 * 1000, tokenExpiration: 60 * 60 * 8 },
  admin: { useAsTitle: 'email', defaultColumns: ['email', 'role'], hidden: ({ user }) => !isAdmin(user as { role?: string } | null) },
  access: {
    admin: ({ req }) => Boolean(req.user && ['admin', 'editor'].includes(req.user.role)),
    create: ({ req }) => isAdmin(req.user),
    read: ({ req }) => isAdmin(req.user) ? true : req.user ? { id: { equals: req.user.id } } : false,
    update: ({ req }) => isAdmin(req.user) ? true : req.user ? { id: { equals: req.user.id } } : false,
    delete: ({ req }) => isAdmin(req.user),
  },
  fields: [
    {
      name: 'role', type: 'select', label: 'Permiso', required: true, defaultValue: 'editor',
      options: [{ label: 'Administrador', value: 'admin' }, { label: 'Editor', value: 'editor' }],
      access: { create: ({ req }) => isAdmin(req.user), update: ({ req }) => isAdmin(req.user) },
      admin: { description: 'Los administradores gestionan usuarios; los editores gestionan imágenes y contenido autorizado.' },
    },
  ],
  hooks: {
    beforeChange: [async ({ data, originalDoc, operation, req }) => {
      if (operation === 'create' && !req.user) {
        if (process.env.NODE_ENV === 'production' && process.env.ALLOW_FIRST_ADMIN_SETUP !== 'true') {
          throw new APIError('La creación inicial de administrador está desactivada.', 403)
        }
        return { ...data, role: 'admin' }
      }
      if (operation === 'update' && originalDoc?.role === 'admin' && data.role && data.role !== 'admin') {
        const admins = await req.payload.count({ collection: 'users', where: { role: { equals: 'admin' } }, overrideAccess: true, req })
        if (admins.totalDocs <= 1) throw new APIError('Debe existir al menos un administrador.', 400)
      }
      return data
    }],
    beforeDelete: [async ({ id, req }) => {
      if (String(id) === String(req.user?.id)) throw new APIError('No puedes eliminar tu propia cuenta.', 400)
      const user = await req.payload.findByID({ collection: 'users', id, overrideAccess: true, req })
      if (user.role === 'admin') {
        const admins = await req.payload.count({ collection: 'users', where: { role: { equals: 'admin' } }, overrideAccess: true, req })
        if (admins.totalDocs <= 1) throw new APIError('Debe existir al menos un administrador.', 400)
      }
    }],
  },
}
