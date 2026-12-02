# Desarrollo de Payload CMS

Payload está integrado en `/admin` con usuarios, roles, imágenes, catálogo, servicios, datos de empresa y bandeja de consultas. Payload usa PostgreSQL para los datos y R2 para las imágenes. Los importadores locales cargan los 13 productos y los cuatro servicios iniciales. La web consulta los contenidos publicados en Payload.

## Requisitos

- Node.js `^22.23.5`, `^24.22.3` o `>=26.13.1`, según los requisitos de Payload 3.94.2.
- Instalar PostgreSQL 17 y crear una base local vacía con codificación UTF-8 llamada `mjcreart` desde pgAdmin o `createdb`. El rol de Payload necesita permisos para crear y modificar objetos en esa base.
- Instalar las dependencias con `npm ci`. En PowerShell puedes usar `npm.cmd` si la política bloquea `npm.ps1`.
- Copiar `.env.example` a `.env.local` si aún no existe. Conserva tu `PAYLOAD_SECRET` si ya lo configuraste y agrega `DATABASE_URL` con el usuario, la contraseña, el puerto y el nombre de tu base. Codifica los caracteres reservados de la contraseña en la URL, por ejemplo `@` como `%40`. Mantén el archivo fuera de Git.
- Aplicar el esquema con `npm run payload:migrate`. Repite este comando cuando se agreguen migraciones.
- Ejecutar `npm run payload:import-catalog` y `npm run payload:import-company` para cargar los datos iniciales. Ambos importadores requieren una conexión local.
- Ejecutar `npm run dev` y abrir `/admin` en el servidor local. El primer usuario creado en esa base será administrador.

Wrangler simula R2 localmente y conserva sus archivos en `.wrangler/`. PostgreSQL conserva los registros en su propio directorio de datos. Si ya se usó D1, sus archivos siguen en `.wrangler/` y las migraciones anteriores están en el historial de Git. Los importadores cargan el contenido inicial. Las cuentas, consultas y ediciones realizadas en D1 requieren un traslado de datos aparte.

## Roles e imágenes

- El administrador gestiona usuarios y sus roles. No puede eliminar su propia cuenta ni degradar al último administrador.
- El editor puede administrar imágenes y editar su propia cuenta; no puede ver las demás cuentas ni modificar permisos.
- Las imágenes públicas se pueden leer sin iniciar sesión; solamente administradores y editores pueden subirlas o modificarlas. No almacenar imágenes confidenciales en esta biblioteca.
- Se admiten archivos JPEG, PNG y WebP con descripción alternativa. La solicitud completa de subida tiene un límite de 20 MB. La biblioteca conserva el archivo completo; la optimización y la galería de productos corresponden a etapas posteriores.
- Administradores y editores pueden gestionar categorías, tecnologías, productos y servicios. Los visitantes solo pueden consultar contenidos publicados que no estén ocultos. Solo el administrador puede modificar la configuración de empresa y el destinatario de notificaciones. Las consultas están restringidas al personal autorizado.

## Catálogo administrable

En «Productos e insumos» se puede crear un borrador, seleccionar una o más categorías y una tecnología o grupo, agregar descripción, características e imágenes, y publicar. El enlace se genera al crear el producto y queda fijo. Las categorías y tecnologías también tienen identificadores permanentes y no pueden eliminarse mientras estén asignadas a productos.

El código es opcional y único: se guardará en mayúsculas cuando se complete. El stock es opcional y admite únicamente enteros iguales o mayores a cero. La ausencia de stock muestra «Consultar disponibilidad» y cero muestra «Agotado». Cada ficha prepara una consulta por WhatsApp con el nombre y, cuando existe, el código. El precio es opcional. No se han inventado códigos ni stock durante la importación.

Las fichas muestran la imagen principal y una galería si se agregan imágenes adicionales. Los productos publicados y no ocultos se consultan en cada solicitud, aplicando las reglas de acceso públicas. Los favoritos permanecen en el navegador y muestran únicamente productos públicos disponibles.

Para repetir la importación local de los datos originales, ejecutar `npm run payload:import-catalog`. El importador solo crea registros faltantes por identificador y no sobrescribe los productos existentes; está bloqueado en producción. Una importación a producción requiere un procedimiento específico, revisión y respaldo.

## Servicios y empresa

En «Servicios» se pueden crear, editar, ordenar, publicar y ocultar servicios, con su descripción e imagen. Cada servicio puede tener un mensaje de WhatsApp personalizado; si se deja vacío, se usa un mensaje automático con su nombre. Los cambios publicados aparecen en el inicio y en la página de servicios. El número de WhatsApp de las consultas proviene de «Empresa y contenido».

En «Empresa y contenido», el administrador puede actualizar dirección, mapa, teléfono, WhatsApp, correos visibles, horario, redes sociales, logo, imagen principal y textos de inicio, Nosotros, servicios y contacto. El correo de contacto visible no activa el formulario ni configura su destinatario. Las redes dejadas en blanco se ocultan. Los enlaces externos deben usar HTTPS y WhatsApp debe contener solo dígitos con código de país.

`npm run payload:import-company` incorpora los cuatro servicios originales y las imágenes originales del sitio solo si faltan; no sobrescribe ediciones existentes. Está limitado al entorno local.

## Formulario y bandeja de consultas

El formulario guarda las consultas en «Consultas» de Payload. Administradores y editores pueden leerlas y cambiar su estado entre «Nueva», «En atención» y «Atendida»; solo el administrador puede eliminarlas. Los visitantes no pueden consultar la bandeja ni crear registros directamente mediante la API genérica. El estado visible de la notificación indica si el proveedor la aceptó, no si llegó a la bandeja de entrada.

El destinatario se configura más adelante en «Notificaciones de consultas», una sección privada del administrador. Para activar el envío hay que configurar también en el servidor `RESEND_API_KEY` y `CONTACT_EMAIL_FROM` con un remitente autorizado por Resend. Las tres piezas deben estar configuradas. El correo público de la empresa es independiente y no se utiliza como destinatario automáticamente.

Sin configuración, la consulta se guarda y figura como «No configurada»; con un destinatario pero sin proveedor válido, o si este falla, queda como «Error al enviar». El formulario confirma únicamente que la consulta se recibió. No hay reintentos automáticos ni garantía de entrega por correo: revisar periódicamente la bandeja y la configuración. La recuperación de contraseña de Payload sigue desactivada hasta configurar su propio adaptador de correo; la notificación del formulario no la habilita.

El formulario valida los datos, incorpora un campo trampa y limita los envíos recientes mediante una huella HMAC de la dirección proporcionada por Cloudflare. La huella no es visible en el panel. El control es básico: la comprobación y la creación no son una operación atómica; conviene añadir protección de Cloudflare contra abuso antes de producción. Si Cloudflare no proporciona una dirección, los visitantes comparten el límite de respaldo. Las consultas y huellas se conservan hasta que un administrador las elimine, por lo que se debe definir una política de conservación y respaldo antes del lanzamiento.

## Comprobaciones

- `npm run build` compila la aplicación Next.js.
- `npm run payload:importmap` actualiza el mapa de componentes de Payload tras modificar la configuración del panel.
- `npm run cloudflare:build` compila para Cloudflare mediante OpenNext.
- `npm run cloudflare:preview` compila e inicia una vista previa local de Workers.

OpenNext advierte que en Windows puede presentar incompatibilidades; si ocurre, realizar la prueba en WSL o en un entorno compatible.

## Antes de producción

Sigue la [guía de despliegue en Cloudflare](DEPLOY_CLOUDFLARE.md) para crear los recursos, aplicar las migraciones, cargar el contenido y desplegar. Los comandos locales y los de producción usan archivos de configuración distintos.

Las pruebas `node scripts/test-cms-security.cjs`, `node scripts/test-catalog.cjs`, `node scripts/test-web-cms.cjs`, `node scripts/test-company.cjs` y `node scripts/test-contact.cjs` se ejecutan únicamente contra un servidor local con una base PostgreSQL de pruebas independiente en `DATABASE_URL`. Aplica las migraciones antes de iniciar el servidor y configura `PAYLOAD_LOCAL_STATE_DIR` con un directorio temporal para los archivos R2 y, de ser necesario, indicar `TEST_BASE_URL`. Las pruebas de seguridad y contacto requieren una base vacía; las del catálogo y la web requieren importar primero el catálogo. Para la prueba de empresa se deben importar previamente el catálogo y los datos de empresa. Nunca apuntar las pruebas a datos reales: crean usuarios, consultas, modifican contenido y suben archivos de prueba.
