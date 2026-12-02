// Requires an isolated local PostgreSQL database and R2 state imported with scripts/import-catalog.ts.
const assert = require('node:assert/strict')
const crypto = require('node:crypto')
const base = new URL(process.env.TEST_BASE_URL || 'http://127.0.0.1:3114')
if (!['localhost', '127.0.0.1', '::1'].includes(base.hostname)) throw new Error('La prueba solo admite un servidor local aislado.')
const token = crypto.randomBytes(8).toString('hex')
async function request(path, { method = 'GET', cookie, json } = {}) {
  const headers = {}
  if (cookie) headers.cookie = cookie
  if (json) headers['content-type'] = 'application/json'
  const response = await fetch(new URL(path, base), { method, headers, body: json && JSON.stringify(json) })
  return { response, data: await response.json().catch(() => ({})), cookie: response.headers.get('set-cookie')?.split(';')[0] }
}
async function main() {
  let r = await request('/api/products?limit=100&depth=1')
  assert.equal(r.response.status, 200)
  assert.equal(r.data.totalDocs, 13, 'La migración debe incluir los 13 productos existentes')
  assert.equal(r.data.docs.filter(x => x.image).length, 5, 'Cinco productos deben tener imagen')
  assert.ok(r.data.docs.every(x => x.stock == null && x.code == null), 'No se deben inventar códigos o stock')
  const laser = r.data.docs.find(x => x.slug === 'laser-pro-fanwen')
  assert.ok(laser.categories.some(x => x.slug === 'impresoras') && laser.categories.some(x => x.slug === 'otros'))
  r = await request('/api/users/first-register', { method: 'POST', json: { email: `admin-${token}@example.invalid`, password: crypto.randomBytes(20).toString('hex') } })
  assert.equal(r.response.status, 200, 'La prueba requiere una base sin usuarios')
  const admin = r.cookie
  const editorPassword = crypto.randomBytes(20).toString('hex')
  const editorEmail = `editor-${token}@example.invalid`
  r = await request('/api/users', { method: 'POST', cookie: admin, json: { email: editorEmail, password: editorPassword, role: 'editor' } })
  assert.equal(r.response.status, 201, 'El administrador debe poder crear un editor')
  r = await request('/api/users/login', { method: 'POST', json: { email: editorEmail, password: editorPassword } })
  assert.equal(r.response.status, 200)
  const editor = r.cookie
  const categories = await request('/api/categories')
  const technologies = await request('/api/technologies')
  const product = { name: `Producto de prueba ${token}`, categories: [categories.data.docs[0].id], technology: technologies.data.docs[0].id, description: 'Prueba temporal', _status: 'published' }
  r = await request('/api/products', { method: 'POST', json: product })
  assert.equal(r.response.status, 403, 'Un visitante no puede crear productos')
  r = await request(`/api/categories/${categories.data.docs[0].id}`, { method: 'DELETE', cookie: editor })
  assert.equal(r.response.status, 400, 'No se debe eliminar una categoría con productos')
  r = await request(`/api/technologies/${technologies.data.docs[0].id}`, { method: 'DELETE', cookie: editor })
  assert.equal(r.response.status, 400, 'No se debe eliminar una tecnología con productos')
  r = await request('/api/products', { method: 'POST', cookie: admin, json: { ...product, stock: -1 } })
  assert.ok(r.response.status >= 400, 'Se debe rechazar stock negativo')
  r = await request('/api/products', { method: 'POST', cookie: admin, json: { ...product, stock: 1.5 } })
  assert.ok(r.response.status >= 400, 'Se debe rechazar stock fraccionario')
  r = await request('/api/products', { method: 'POST', cookie: editor, json: { ...product, stock: 0, code: '  abc-01  ' } })
  assert.equal(r.response.status, 201, JSON.stringify(r.data))
  assert.equal(r.data.doc.stock, 0)
  assert.equal(r.data.doc.code, 'ABC-01')
  const id = r.data.doc.id
  r = await request('/api/products', { method: 'POST', cookie: admin, json: { ...product, name: 'Otro producto ' + token, code: 'abc-01' } })
  assert.ok(r.response.status >= 400, 'No se deben aceptar códigos duplicados')
  r = await request(`/api/products/${id}`, { method: 'PATCH', cookie: admin, json: { slug: 'otro-enlace' } })
  assert.ok(r.response.status >= 400, 'El enlace del producto debe conservarse')
  r = await request(`/api/products/${id}`, { method: 'PATCH', cookie: admin, json: { archived: true } })
  assert.equal(r.response.status, 200)
  r = await request(`/api/products/${id}`)
  assert.ok(r.response.status === 403 || r.response.status === 404, 'Un producto oculto no debe ser público')
  r = await request('/api/products?draft=true', { method: 'POST', cookie: admin, json: { ...product, name: 'Borrador ' + token, _status: 'draft' } })
  assert.equal(r.response.status, 201, JSON.stringify(r.data))
  r = await request(`/api/products/${r.data.doc.id}`)
  assert.ok(r.response.status === 403 || r.response.status === 404, 'Un borrador no debe ser público')
  console.log('Migración, stock, códigos, borradores y permisos: correctos.')
}
main().catch((error) => { console.error(error.message); process.exitCode = 1 })
