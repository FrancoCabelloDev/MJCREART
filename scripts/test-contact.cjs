// Run only against an isolated local instance with an empty PostgreSQL database and no email configuration.
const assert = require('node:assert/strict')
const crypto = require('node:crypto')
const base = new URL(process.env.TEST_BASE_URL || 'http://127.0.0.1:3118')
if (!['localhost', '127.0.0.1', '::1'].includes(base.hostname)) throw new Error('La prueba solo admite un servidor local aislado.')
const unique = crypto.randomBytes(6).toString('hex')
const password = crypto.randomBytes(20).toString('hex')
const sample = { name: 'Persona de prueba', email: 'persona@example.invalid', subject: 'Consulta de prueba', message: '¿Podrían brindarme información?' }
async function request(path, { method = 'GET', cookie, json, raw } = {}) {
  const headers = {}
  if (cookie) headers.cookie = cookie
  if (json || raw) headers['content-type'] = 'application/json'
  const response = await fetch(new URL(path, base), { method, headers, body: json ? JSON.stringify(json) : raw })
  const data = await response.json().catch(() => ({}))
  return { response, data, cookie: response.headers.get('set-cookie')?.split(';')[0] }
}
async function main() {
  let r = await request('/api/inquiries')
  assert.equal(r.response.status, 403, 'Las consultas no deben ser públicas')
  r = await request('/api/inquiries', { method: 'POST', json: sample })
  assert.equal(r.response.status, 403, 'No se deben crear consultas mediante la API genérica')
  r = await request('/api/contacto', { method: 'POST', json: { ...sample, email: 'correo-no-valido' } })
  assert.equal(r.response.status, 400, 'Debe validar el correo')
  r = await request('/api/contacto', { method: 'POST', json: { ...sample, subject: 'a'.repeat(151) } })
  assert.equal(r.response.status, 400, 'Debe validar la longitud')
  r = await request('/api/contacto', { method: 'POST', raw: '{' })
  assert.equal(r.response.status, 400, 'Debe rechazar JSON inválido')
  r = await request('/api/contacto', { method: 'POST', json: { ...sample, website: 'spam' } })
  assert.equal(r.response.status, 200)
  r = await request('/api/contacto', { method: 'POST', json: sample })
  assert.equal(r.response.status, 200, 'La consulta debe guardarse')
  const adminEmail = `admin-${unique}@example.invalid`
  r = await request('/api/users/first-register', { method: 'POST', json: { email: adminEmail, password } })
  assert.equal(r.response.status, 200, 'La base de prueba debe estar vacía')
  const admin = r.cookie
  r = await request('/api/inquiries', { cookie: admin })
  assert.equal(r.response.status, 200)
  assert.equal(r.data.totalDocs, 1, 'El campo trampa no debe crear registros')
  const inquiry = r.data.docs[0]
  assert.equal(inquiry.status, 'new')
  assert.equal(inquiry.notificationStatus, 'not_configured')
  assert.ok(!('ipHash' in inquiry), 'La huella no debe exponerse al personal')
  const editorEmail = `editor-${unique}@example.invalid`
  r = await request('/api/users', { method: 'POST', cookie: admin, json: { email: editorEmail, password, role: 'editor' } })
  assert.equal(r.response.status, 201)
  r = await request('/api/users/login', { method: 'POST', json: { email: editorEmail, password } })
  assert.equal(r.response.status, 200)
  const editor = r.cookie
  r = await request('/api/globals/contact-settings')
  assert.equal(r.response.status, 403, 'El destinatario no debe ser público')
  r = await request('/api/globals/contact-settings', { method: 'POST', cookie: editor, json: { recipient: 'otro@example.invalid' } })
  assert.equal(r.response.status, 403, 'El editor no debe cambiar el destinatario')
  r = await request('/api/inquiries', { cookie: editor })
  assert.equal(r.response.status, 200, 'El editor debe poder atender consultas')
  r = await request(`/api/inquiries/${inquiry.id}`, { method: 'PATCH', cookie: editor, json: { status: 'done', message: 'Cambio no autorizado', notificationStatus: 'sent' } })
  assert.equal(r.response.status, 200)
  r = await request(`/api/inquiries/${inquiry.id}`, { cookie: editor })
  assert.equal(r.data.status, 'done')
  assert.equal(r.data.message, sample.message, 'El contenido original debe permanecer intacto')
  assert.equal(r.data.notificationStatus, 'not_configured', 'El estado de notificación no debe poder alterarse')
  r = await request(`/api/inquiries/${inquiry.id}`, { method: 'DELETE', cookie: editor })
  assert.equal(r.response.status, 403, 'Solo un administrador debe eliminar consultas')
  for (let i = 0; i < 4; i++) {
    r = await request('/api/contacto', { method: 'POST', json: sample })
    assert.equal(r.response.status, 200)
  }
  r = await request('/api/contacto', { method: 'POST', json: sample })
  assert.equal(r.response.status, 429, 'Debe limitar los envíos repetidos')
  console.log('Formulario, privacidad, estados y límite de consultas: correctos.')
}
main().catch(error => { console.error(error.message); process.exitCode = 1 })
