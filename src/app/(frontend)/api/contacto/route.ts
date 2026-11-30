import { getPayload } from 'payload'
import config from '@payload-config'

const maxBodyBytes = 8 * 1024
const json = (message: string, status = 200) => Response.json({ message }, { status, headers: { 'Cache-Control': 'no-store' } })
const emailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/

async function bodyText(request: Request): Promise<string> {
  const reader = request.body?.getReader()
  if (!reader) throw new Error('empty')
  let total = 0, text = ''
  const decoder = new TextDecoder()
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.byteLength
    if (total > maxBodyBytes) { await reader.cancel(); throw new Error('too large') }
    text += decoder.decode(value, { stream: true })
  }
  return text + decoder.decode()
}

async function hashIP(ip: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(process.env.PAYLOAD_SECRET || ''), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(ip))
  return Array.from(new Uint8Array(signature), byte => byte.toString(16).padStart(2, '0')).join('')
}

export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return json('No se pudo procesar la consulta.', 415)
  let input: Record<string, unknown>
  try {
    const parsed = JSON.parse(await bodyText(request))
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('invalid')
    input = parsed
  } catch { return json('Revisa los datos e inténtalo de nuevo.', 400) }
  if (typeof input.website === 'string' && input.website.trim()) return json('Recibimos tu consulta. Gracias por escribirnos.')
  const field = (value: unknown) => typeof value === 'string' ? value.trim() : ''
  const name = field(input.name), email = field(input.email), subject = field(input.subject), message = field(input.message)
  if (!name || name.length > 100 || !email || email.length > 254 || !emailPattern.test(email) || !subject || subject.length > 150 || !message || message.length > 1500 || /[\r\n\x00-\x1f\x7f]/.test(name + email + subject) || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(message)) {
    return json('Completa los campos con datos válidos e inténtalo de nuevo.', 400)
  }
  try {
    const payload = await getPayload({ config })
    // Trust the Cloudflare-provided address only in production; never trust X-Forwarded-For.
    const ip = process.env.NODE_ENV === 'production' ? (request.headers.get('cf-connecting-ip') || 'sin-direccion') : 'local'
    const ipHash = await hashIP(ip)
    const recent = await payload.count({ collection: 'inquiries', overrideAccess: true, where: { and: [{ ipHash: { equals: ipHash } }, { createdAt: { greater_than: new Date(Date.now() - 15 * 60 * 1000).toISOString() } }] } })
    if (recent.totalDocs >= 5) return json('Has enviado varias consultas. Inténtalo de nuevo en unos minutos.', 429)
    const inquiry = await payload.create({ collection: 'inquiries', overrideAccess: true, data: { name, email, subject, message, ipHash, status: 'new' } })
    const { RESEND_API_KEY: apiKey, CONTACT_EMAIL_FROM: from } = process.env
    let to: string | null | undefined, settingsFailed = false
    try { to = (await payload.findGlobal({ slug: 'contact-settings', overrideAccess: true })).recipient } catch { settingsFailed = true }
    if (to || settingsFailed) {
      let notificationStatus: 'sent' | 'failed' = 'failed'
      if (apiKey && from && to && emailPattern.test(to) && !/[\r\n]/.test(from + to)) {
        try {
          const response = await fetch('https://api.resend.com/emails', {
            method: 'POST', headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ from, to: [to], reply_to: email, subject: 'Nueva consulta desde MJ CREART', text: `Nombre: ${name}\nCorreo: ${email}\nAsunto: ${subject}\n\n${message}` }),
            signal: AbortSignal.timeout(5000),
          })
          if (response.ok) notificationStatus = 'sent'
        } catch { /* The saved inquiry remains available to staff. */ }
      }
      try { await payload.update({ collection: 'inquiries', id: inquiry.id, overrideAccess: true, data: { notificationStatus } }) } catch { /* Do not report a failed submission after it was saved. */ }
    }
    return json('Recibimos tu consulta. Gracias por escribirnos.')
  } catch {
    return json('No pudimos guardar tu consulta. Inténtalo de nuevo más tarde.', 503)
  }
}
