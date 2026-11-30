import type { GlobalConfig } from 'payload'

const url = (value: unknown) => {
  if (!value) return true
  try { return new URL(String(value)).protocol === 'https:' || 'Usa un enlace https válido.' } catch { return 'Usa un enlace https válido.' }
}
export const Company: GlobalConfig = {
  slug: 'company', label: 'Empresa y contenido',
  access: { read: () => true, update: ({ req }) => req.user?.role === 'admin' },
  fields: [
    { name: 'address', label: 'Dirección completa', type: 'text', required: true, defaultValue: 'Jr. San Cristóbal 1660, interior 399, piso 3. La Victoria, Lima.' },
    { name: 'addressShort', label: 'Dirección para el encabezado', type: 'text', required: true, defaultValue: 'Jr. San Cristóbal 1660, interior 399, piso 3' },
    { name: 'locationName', label: 'Nombre de la tienda', type: 'text', required: true, defaultValue: 'San Cristóbal' },
    { name: 'locationCity', label: 'Distrito y ciudad', type: 'text', required: true, defaultValue: 'La Victoria, Lima' },
    { name: 'mapsURL', label: 'Enlace de Google Maps', type: 'text', required: true, defaultValue: 'https://maps.app.goo.gl/NvS4bZMsSwwRdF5a7', validate: url },
    { name: 'phoneDisplay', label: 'Teléfono visible', type: 'text', required: true, defaultValue: '+51 930 285 016' },
    { name: 'phoneNumber', label: 'Número para llamadas', type: 'text', required: true, defaultValue: '+51930285016', validate: (v) => /^\+?[1-9]\d{6,14}$/.test(v || '') || 'Ingresa el número con código de país, sin espacios.' },
    { name: 'whatsappNumber', label: 'Número de WhatsApp', type: 'text', required: true, defaultValue: '51930285016', validate: (v) => /^[1-9]\d{6,14}$/.test(v || '') || 'Ingresa el número con código de país, solo dígitos.' },
    { name: 'salesEmail', label: 'Correo de ventas', type: 'email', required: true, defaultValue: 'ventas@mjcreartsac.com' },
    { name: 'contactEmail', label: 'Correo de contacto visible', type: 'email', required: true, defaultValue: 'admin@mjcreartperu.com', admin: { description: 'Solo cambia el correo mostrado en la web. Las notificaciones del formulario se configuran por separado.' } },
    { name: 'hours', label: 'Horario de atención', type: 'text', required: true, defaultValue: 'Lunes a sábado · 9:00 a 17:00' },
    { name: 'facebook', label: 'Facebook', type: 'text', defaultValue: 'https://www.facebook.com/MJCREARTSAC', validate: url },
    { name: 'instagram', label: 'Instagram', type: 'text', defaultValue: 'https://www.instagram.com/mjcreart/', validate: url },
    { name: 'tiktok', label: 'TikTok', type: 'text', defaultValue: 'https://www.tiktok.com/@mjcreartsac', validate: url },
    { name: 'logo', label: 'Logo de la empresa', type: 'upload', relationTo: 'media', admin: { description: 'Utiliza una imagen cuadrada con el logo centrado.' } },
    { name: 'heroImage', label: 'Imagen principal de inicio', type: 'upload', relationTo: 'media' },
    { name: 'heroTitle', label: 'Título principal de inicio', type: 'text', required: true, defaultValue: 'Maquinaria para impresión textil.' },
    { name: 'heroDescription', label: 'Texto principal de inicio', type: 'textarea', required: true, defaultValue: 'Equipos de sublimación y DTF, insumos y servicios de producción para tu taller. Encuéntranos en Gamarra, Lima.' },
    { name: 'aboutTitle', label: 'Título de Nosotros', type: 'text', required: true, defaultValue: 'Desde 2014, en la industria gráfica y textil.' },
    { name: 'aboutDescription', label: 'Texto de Nosotros', type: 'textarea', required: true, defaultValue: 'Somos una empresa peruana de maquinaria, insumos y accesorios para talleres de sublimación y gráfica publicitaria. Acompañamos a nuestros clientes con asesoría y respaldo técnico a nivel nacional.' },
    { name: 'servicesTitle', label: 'Título de la sección de servicios', type: 'text', required: true, defaultValue: 'Servicios para tu producción textil.' },
    { name: 'servicesIntro', label: 'Texto de la sección de servicios', type: 'textarea', required: true, defaultValue: 'Del diseño al acabado, encuentra el servicio que necesita tu proyecto.' },
    { name: 'servicesPageTitle', label: 'Título de la página de servicios', type: 'text', required: true, defaultValue: 'Nuestros servicios' },
    { name: 'servicesPageIntro', label: 'Texto de la página de servicios', type: 'textarea', required: true, defaultValue: 'Diseño, impresión y corte para tus proyectos textiles.' },
    { name: 'contactTitle', label: 'Título de contacto', type: 'text', required: true, defaultValue: 'Contáctanos' },
    { name: 'contactIntro', label: 'Texto principal de contacto', type: 'textarea', required: true, defaultValue: 'Conversemos sobre tu próximo proyecto de impresión textil.' },
    { name: 'storeIntro', label: 'Presentación de la tienda', type: 'textarea', required: true, defaultValue: 'Visítanos en Gamarra o comunícate con nuestros asesores para consultar por impresoras, insumos y servicios de impresión textil.' },
    { name: 'legacyImported', type: 'checkbox', defaultValue: false, admin: { hidden: true } },
  ],
}
