// Run only against an isolated local Payload instance with an empty PostgreSQL database.
const fs = require('node:fs')
const crypto = require('node:crypto')
const assert = require('node:assert/strict')
const base = new URL(process.env.TEST_BASE_URL || 'http://127.0.0.1:3114')
if (!['localhost', '127.0.0.1', '::1'].includes(base.hostname)) throw new Error('La prueba solo admite un servidor local aislado.')
const token = crypto.randomBytes(6).toString('hex')
const password = crypto.randomBytes(20).toString('hex')
const url = (path) => new URL(path, base)
async function request(path, { cookie, json, body, method = 'GET' } = {}) {
  const headers = {}
  if (cookie) headers.cookie = cookie
  if (json) headers['content-type'] = 'application/json'
  const response = await fetch(url(path), { method, headers, body: json ? JSON.stringify(json) : body, redirect: 'manual' })
  const data = await response.json().catch(() => ({}))
  return { response, data, cookie: response.headers.get('set-cookie')?.split(';')[0] }
}
const json = (email, role) => ({ email, password, ...(role ? { role } : {}) })
async function main() {
  const adminEmail = `admin-${token}@example.invalid`
  const editorEmail = `editor-${token}@example.invalid`
  let r = await request('/api/users/first-register', { method: 'POST', json: json(adminEmail, 'editor') })
  assert.equal(r.response.status, 200, 'El servidor de prueba debe tener una base vacía')
  assert.equal(r.data.user.role, 'admin', 'El primer usuario debe ser administrador')
  const admin = r.cookie
  const adminId = r.data.user.id
  r = await request('/api/users', { method: 'POST', cookie: admin, json: json(editorEmail, 'editor') })
  assert.equal(r.response.status, 201, 'El administrador debe poder crear un editor')
  const editorId = r.data.doc.id
  r = await request('/api/users/login', { method: 'POST', json: json(editorEmail) })
  assert.equal(r.response.status, 200, 'El editor debe poder iniciar sesión')
  const editor = r.cookie
  r = await request('/api/users', { method: 'POST', cookie: editor, json: json(`otro-${token}@example.invalid`, 'admin') })
  assert.equal(r.response.status, 403, 'El editor no debe poder crear usuarios')
  r = await request(`/api/users/${editorId}`, { method: 'PATCH', cookie: editor, json: { role: 'admin' } })
  assert.ok([200, 400, 403].includes(r.response.status))
  r = await request('/api/users/me', { cookie: editor })
  assert.equal(r.data.user.role, 'editor', 'El editor no debe poder ascenderse')
  r = await request('/api/users', { cookie: editor })
  assert.ok(r.response.status === 403 || r.data.docs.every((user) => String(user.id) === String(editorId)), 'El editor no debe listar otros usuarios')
  r = await request(`/api/users/${adminId}`, { method: 'PATCH', cookie: admin, json: { role: 'editor' } })
  assert.equal(r.response.status, 400, 'No se debe degradar al último administrador')
  r = await request(`/api/users/${adminId}`, { method: 'DELETE', cookie: admin })
  assert.equal(r.response.status, 400, 'No se debe eliminar la propia cuenta')
  const image = fs.readFileSync('public/productos/laser-pro.webp')
  const form = () => { const f = new FormData(); f.set('_payload', JSON.stringify({ alt: 'Imagen de prueba' })); f.set('file', new Blob([image], { type: 'image/webp' }), 'prueba.webp'); return f }
  r = await request('/api/media', { method: 'POST', body: form() })
  assert.equal(r.response.status, 403, 'Un visitante no debe subir imágenes')
  r = await request('/api/media', { method: 'POST', cookie: editor, body: form() })
  assert.equal(r.response.status, 201, 'El editor debe poder subir imágenes')
  const mediaId = r.data.doc.id
  const imageURL = r.data.doc.url
  r = await request(`/api/media/${mediaId}`)
  assert.equal(r.response.status, 200, 'Las imágenes públicas deben poder consultarse')
  const fileResponse = await fetch(new URL(imageURL, base))
  assert.equal(fileResponse.status, 200, 'El archivo debe poder recuperarse desde R2')
  assert.equal((await fileResponse.arrayBuffer()).byteLength, image.byteLength, 'La imagen debe conservarse completa')
  r = await request(`/api/media/${mediaId}`, { method: 'DELETE', cookie: editor })
  assert.equal(r.response.status, 200, 'El editor debe poder eliminar imágenes')
  const badFile = new FormData()
  badFile.set('_payload', JSON.stringify({ alt: 'Archivo incorrecto' }))
  badFile.set('file', new Blob(['contenido no permitido'], { type: 'text/plain' }), 'prueba.txt')
  r = await request('/api/media', { method: 'POST', cookie: editor, body: badFile })
  assert.ok(r.response.status >= 400, 'No se deben aceptar archivos que no sean imágenes')
  r = await request(`/api/users/${editorId}`, { method: 'PATCH', cookie: admin, json: { role: 'admin' } })
  assert.equal(r.response.status, 200, 'El administrador debe poder cambiar permisos')
  r = await request(`/api/users/${editorId}`, { method: 'PATCH', cookie: admin, json: { role: 'editor' } })
  assert.equal(r.response.status, 200, 'El administrador debe poder revocar permisos')
  r = await request('/api/users', { method: 'POST', cookie: editor, json: json(`tercero-${token}@example.invalid`) })
  assert.equal(r.response.status, 403, 'La revocación debe aplicarse a sesiones existentes')
  console.log('Permisos, acceso y carga de imágenes: correctos.')
}
main().catch((error) => { console.error(error.message); process.exitCode = 1 })
