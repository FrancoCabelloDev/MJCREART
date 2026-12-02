export function assertLocalImport() {
  const connectionString = process.env.DATABASE_URL
  const url = connectionString ? URL.parse(connectionString) : null
  const isLocal = url && ['postgres:', 'postgresql:'].includes(url.protocol)
    && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
    && !url.searchParams.has('host')
  if (process.env.NODE_ENV === 'production' || !isLocal) {
    throw new Error('La importación requiere un PostgreSQL local en DATABASE_URL y el entorno de desarrollo.')
  }
}
