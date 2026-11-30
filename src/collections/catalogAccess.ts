import type { Access } from 'payload'

export const canManageCatalog: Access = ({ req }) => ['admin', 'editor'].includes(req.user?.role || '')
export const catalogSlug = (value: string) => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
