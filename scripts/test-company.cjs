// Run only against an isolated local PostgreSQL database and R2 state with both import scripts applied.
const assert = require('node:assert/strict')
const crypto = require('node:crypto')
const base = new URL(process.env.TEST_BASE_URL || 'http://127.0.0.1:3116')
if (!['localhost', '127.0.0.1', '::1'].includes(base.hostname)) throw new Error('La prueba solo admite un servidor local aislado.')
const token = crypto.randomBytes(8).toString('hex')
const password = crypto.randomBytes(20).toString('hex')
async function request(path, { method = 'GET', cookie, json } = {}) {
  const headers = {}
  if (cookie) headers.cookie = cookie
  if (json) headers['content-type'] = 'application/json'
  const response = await fetch(new URL(path, base), { method, headers, body: json && JSON.stringify(json) })
  const text = await response.text()
  let data; try { data = JSON.parse(text) } catch { data = null }
  return { response, text, data, cookie: response.headers.get('set-cookie')?.split(';')[0] }
}
async function main() {
  let r = await request('/api/services?limit=100&depth=1')
  assert.equal(r.data.totalDocs, 4, 'Deben migrarse cuatro servicios')
  assert.equal(r.data.docs.filter(service => service.image?.url).length, 4)
  const serviceId = r.data.docs[0].id
  for (const page of ['/', '/servicios']) {
    r = await request(page)
    assert.equal(r.response.status, 200)
    assert.ok(r.text.includes('Diseño gráfico'))
  }
  r = await request('/api/users/first-register', { method: 'POST', json: { email: `admin-${token}@example.invalid`, password } })
  assert.equal(r.response.status, 200, 'La prueba requiere una base sin usuarios')
  const admin = r.cookie
  const editorEmail = `editor-${token}@example.invalid`
  r = await request('/api/users', { method: 'POST', cookie: admin, json: { email: editorEmail, password, role: 'editor' } })
  assert.equal(r.response.status, 201)
  r = await request('/api/users/login', { method: 'POST', json: { email: editorEmail, password } })
  assert.equal(r.response.status, 200)
  const editor = r.cookie
  r = await request('/api/globals/company', { method: 'POST', cookie: editor, json: { whatsappNumber: '51911111111' } })
  assert.equal(r.response.status, 403, 'Solo un administrador debe modificar datos de empresa')
  r = await request('/api/globals/company', { method: 'POST', cookie: admin, json: { mapsURL: 'javascript:alert(1)' } })
  assert.ok(r.response.status >= 400, 'Los enlaces deben usar HTTPS')
  r = await request('/api/globals/company', { method: 'POST', cookie: admin, json: { whatsappNumber: '51911111111', addressShort: 'Dirección de prueba 123', heroTitle: 'Título de prueba' } })
  assert.equal(r.response.status, 200)
  for (const page of ['/', '/servicios', '/contacto', '/catalogo', '/productos/erko-ek-6002-tx-plus']) {
    r = await request(page)
    assert.equal(r.response.status, 200)
    assert.ok(r.text.includes('Dirección de prueba 123') && r.text.includes('wa.me/51911111111'), `Datos centralizados en ${page}`)
  }
  r = await request('/')
  assert.ok(r.text.includes('Título de prueba'))
  r = await request('/productos/erko-ek-6002-tx-plus')
  assert.ok(r.text.includes('wa.me/51911111111?text='), 'La consulta de producto debe usar el número actualizado')
  r = await request(`/api/services/${serviceId}`, { method: 'PATCH', cookie: editor, json: { name: 'Servicio de prueba', description: 'Descripción modificada', whatsappMessage: 'Mensaje especial de prueba' } })
  assert.equal(r.response.status, 200)
  for (const page of ['/', '/servicios']) {
    r = await request(page)
    assert.ok(r.text.includes('Servicio de prueba') && r.text.includes('Descripción modificada') && r.text.includes('Mensaje%20especial%20de%20prueba'))
  }
  r = await request(`/api/services/${serviceId}`, { method: 'PATCH', cookie: editor, json: { hidden: true } })
  assert.equal(r.response.status, 200)
  for (const page of ['/', '/servicios']) {
    r = await request(page)
    assert.ok(!r.text.includes('Servicio de prueba'), 'Los servicios ocultos no deben aparecer')
  }
  r = await request('/contacto')
  assert.ok(r.text.includes('Enviar mensaje') && !r.text.includes('El envío de mensajes estará disponible próximamente.'))
  console.log('Servicios, permisos, datos de empresa y WhatsApp: correctos.')
}
main().catch(error => { console.error(error.message); process.exitCode = 1 })
