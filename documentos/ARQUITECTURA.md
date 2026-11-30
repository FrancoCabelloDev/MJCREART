# Arquitectura y despliegue de MJ CREART

**Fecha:** 24 de noviembre de 2026  
**Estado:** arquitectura base acordada; compatibilidad de ejecución en Cloudflare pendiente de prueba técnica.  
**Propósito:** servir como referencia de implementación del ecommerce, su administración y su evolución hacia compras en línea e integraciones empresariales.

## 1. Alcance y decisiones principales

MJ CREART comercializa impresoras e insumos y ofrece servicios de estampado y personalización. La primera entrega será un catálogo administrable con consultas por WhatsApp. El carrito, checkout, pagos y pedidos forman parte de la evolución prevista; su implementación requiere definir previamente las reglas comerciales.

El proyecto utilizará un **monolito modular organizado por dominios**, con API headless, separación de capas, puertos y adaptadores para integraciones, caché selectiva y adopción progresiva de búsqueda dedicada y colas. La extracción de servicios será una decisión posterior sustentada en necesidades operativas.

Frontend, backend y panel administrativo compartirán inicialmente repositorio y despliegue. El código de servidor permanecerá separado del código enviado al navegador. Compartir proyecto no implica compartir permisos ni exponer credenciales.

| Decisión | Selección |
|---|---|
| Frontend | Next.js convencional, React y TypeScript |
| Backend y administración | Payload CMS integrado en Next.js, con TypeScript |
| Estilos | CSS Modules y variables CSS; diseño propio |
| Persistencia | PostgreSQL, alojado en Supabase en producción |
| Archivos públicos | Cloudflare R2 |
| Ejecución de producción | Cloudflare Workers |
| Adaptación a Workers | `@opennextjs/cloudflare`, sujeta a prueba de compatibilidad |
| Herramienta de despliegue | Wrangler |
| Desarrollo inicial | Node.js y PostgreSQL local en Docker |
| Dominio | Dominio existente del propietario; conexión durante la etapa de despliegue |

**Vite y vinext no forman parte del stack aprobado.** OpenNext adapta el resultado de construcción de Next.js a Workers. Las versiones de Next.js, Payload, OpenNext y Wrangler se seleccionarán conjuntamente y quedarán fijadas mediante el archivo de bloqueo de dependencias. No se asumirá que cualquier combinación de versiones recientes es compatible.

## 2. Arquitectura lógica

```mermaid
flowchart TD
    Visitors[Visitantes y futuros clientes] --> Web[Web Next.js]
    Staff[Personal MJ CREART] --> Admin[Panel Payload]
    Web --> Application[Casos de uso y módulos del negocio]
    Admin --> Application
    Application --> Catalog[Catálogo y servicios]
    Application --> Content[Contenido y medios]
    Application --> Identity[Identidad y permisos]
    Catalog --> Persistence[Persistencia Payload]
    Content --> Persistence
    Identity --> Persistence
    Persistence --> DB[(PostgreSQL)]
    Content --> Storage[Adaptador de archivos]
    Storage --> R2[R2]
    Application -. Evolución .-> Events[Outbox y procesamiento asíncrono]
    Events -.-> Integrations[Adaptadores ERP y CRM]
    Catalog -. Proyección futura .-> Search[Índice de búsqueda dedicado]
```

Las páginas renderizadas en servidor pueden consultar la API local de Payload sin realizar una petición HTTP al propio despliegue. Las consultas deben respetar explícitamente el contexto del usuario, los permisos y el estado editorial. La API HTTP quedará disponible para interacciones del navegador e integraciones autorizadas.

## 3. Módulos y límites

| Módulo | Responsabilidad | Etapa |
|---|---|---|
| Catálogo | Artículos, variantes, categorías, marcas y compatibilidades | Inicial |
| Servicios | Técnicas, personalización y trabajos realizados | Inicial |
| Contenido | Inicio, banners, navegación y páginas institucionales | Inicial |
| Medios | Metadatos, subidas, presentación y almacenamiento de archivos | Inicial |
| Identidad | Autenticación administrativa y permisos | Inicial |
| Consultas | Construcción de mensajes y enlaces de WhatsApp | Inicial |
| Ventas | Carrito, checkout y pedidos | Evolución |
| Clientes | Cuentas, direcciones e historial | Evolución |
| Pagos | Transacciones, notificaciones y conciliación | Evolución |
| Inventario | Existencias, reservas y movimientos | Evolución según operación del negocio |
| Integraciones | Adaptadores y sincronización con sistemas externos | Evolución |

Cada módulo es responsable de sus datos y publica operaciones concretas para otros módulos. Un módulo no modificará tablas de otro arbitrariamente. Los casos de uso coordinan operaciones entre módulos cuando sea necesario.

Los módulos futuros se describen como límites de diseño; no requieren crear ahora tablas, carpetas vacías ni servicios externos. Payload resolverá directamente operaciones editoriales sencillas. Los flujos comerciales complejos tendrán casos de uso explícitos.

### 3.1 Capas

| Capa | Contenido |
|---|---|
| Presentación | Rutas Next.js, componentes React, formularios administrativos y endpoints |
| Aplicación | Casos de uso, coordinación, transacciones y autorización de operaciones |
| Dominio | Reglas y conceptos del negocio que necesitan independencia de la interfaz |
| Infraestructura | Payload, PostgreSQL, almacenamiento, caché y clientes de servicios externos |

La lógica comercial no dependerá de componentes React ni de formatos particulares de un ERP. Los adaptadores implementarán los contratos que necesiten los casos de uso. Se introducirán abstracciones donde aporten aislamiento real, evitando duplicar todas las funciones de Payload con capas que solo reenvíen llamadas.

## 4. Organización propuesta del repositorio

El árbol es una propuesta de organización; no representa archivos de aplicación ya creados.

```text
mjcreart/
├── ARQUITECTURA.md
├── src/
│   ├── app/
│   │   ├── (web)/                 Rutas públicas y layouts
│   │   └── (payload)/             Panel y rutas generadas de Payload
│   ├── modules/
│   │   ├── catalog/
│   │   │   ├── components/
│   │   │   ├── application/
│   │   │   ├── domain/
│   │   │   └── infrastructure/    Colecciones y persistencia del módulo
│   │   ├── services/
│   │   ├── content/
│   │   ├── media/
│   │   ├── identity/
│   │   └── inquiries/
│   ├── shared/
│   │   ├── ui/
│   │   ├── styles/
│   │   ├── configuration/
│   │   └── utilities/
│   ├── integrations/              Conectores concretos cuando existan
│   ├── migrations/
│   ├── payload-types.ts           Tipos generados
│   └── payload.config.ts          Composición de colecciones y adaptadores
├── public/                       Recursos estáticos propios
├── tests/                        Pruebas de integración y recorridos
├── configuración de Next.js
├── configuración de OpenNext y Wrangler
└── configuración local de Docker y variables de entorno
```

Los grupos de rutas `(web)` y `(payload)` no aparecen en las URLs. `shared` contendrá utilidades realmente comunes; las reglas del catálogo permanecerán dentro de Catálogo. Las pruebas unitarias podrán ubicarse junto a su módulo. Las carpetas se crearán según el código necesario.

## 5. Modelo de datos inicial

| Entidad | Información y relaciones |
|---|---|
| Artículo | ID estable, slug, nombre, tipo impresora/insumo, referencia, marca, modelo, resumen, descripción, categorías, imágenes y especificaciones |
| Variante | Opciones de un artículo, código propio cuando corresponda y atributos de presentación |
| Categoría | Nombre, slug, línea comercial, padre opcional, imagen, descripción y orden |
| Marca | Nombre, slug y logo autorizado |
| Servicio | Nombre, slug, técnica, descripción, opciones de personalización y galería |
| Trabajo realizado | Servicio relacionado, fotografías y descripción autorizada |
| Compatibilidad | Relación entre insumos y equipos; texto complementario cuando no exista ficha del equipo |
| Medio | Clave del archivo, dimensiones, formato, texto alternativo y metadatos |
| Usuario administrativo | Identidad, credenciales gestionadas por Payload y rol |
| Configuración global | Contacto, WhatsApp, horarios, logo, navegación y SEO general |
| Inicio | Hero, banners, destacados y selección de categorías |

### 5.1 Reglas de integridad

- Los IDs no cambian al modificar nombres o slugs. Los códigos de artículo serán únicos cuando existan.
- Los slugs serán únicos por familia de rutas; sus cambios tendrán una política de redirección.
- La jerarquía de categorías no permitirá ciclos ni cruces de línea comercial no previstos.
- Los atributos y especificaciones incluirán unidades y formatos consistentes.
- La disponibilidad editorial inicial no equivale a inventario transaccional.
- La visibilidad de precios será una configuración comercial pendiente; no se publicarán importes ficticios.
- Las futuras cantidades monetarias usarán una representación exacta y moneda explícita. Los pedidos conservarán una copia de los valores utilizados en la compra.

### 5.2 Esquema y migraciones

Payload y su adaptador PostgreSQL serán responsables de las tablas del ecommerce. No se mantendrán migraciones paralelas para las mismas tablas desde herramientas distintas. Las migraciones se versionarán y probarán localmente; producción no utilizará cambios automáticos de esquema propios del modo desarrollo.

Los datos comerciales se editarán desde Payload. El acceso a Supabase para administración técnica no sustituye el flujo editorial de la empresa.

## 6. API headless y seguridad

Payload proporcionará la API del contenido y su panel. Las operaciones de negocio e integraciones se publicarán mediante contratos explícitos y versionados cuando sean necesarios. Una convención posible para endpoints propios es `/api/v1/`; las rutas de Payload conservarán su organización correspondiente.

- Lectura pública limitada a contenido publicado y campos destinados al visitante.
- Escritura editorial exclusiva de usuarios autorizados; roles iniciales administrador y editor.
- Autenticación inicial gestionada por Payload. Supabase Auth no se incorpora para duplicar esa responsabilidad.
- Los endpoints públicos aplicarán paginación, límites y validación de filtros y ordenamientos.
- Los casos de uso internos también aplicarán permisos. La API local de Payload puede omitir controles por defecto: las operaciones sujetas a autorización usarán el contexto de usuario y `overrideAccess: false`, o una comprobación explícita equivalente. Las operaciones privilegiadas serán deliberadas y auditables.
- Las credenciales de BD y almacenamiento permanecerán en el servidor; nunca en variables públicas del frontend.
- Las tablas del backend no se expondrán automáticamente al navegador mediante las APIs de Supabase. Se revisarán permisos de los esquemas expuestos y RLS donde corresponda.
- Sesiones, cookies seguras, límites de intentos y validaciones se probarán sobre el dominio y entorno reales.
- Las futuras notificaciones de pagos o integraciones verificarán firma, identidad y duplicados antes de producir efectos.

Headless significa que el backend puede servir a distintas interfaces. No obliga a utilizar repositorios separados ni a realizar HTTP entre componentes del mismo servidor.

## 7. Frontend y referencia visual

**Referencia obligatoria:** [Fynode Home 5](https://klbtheme.com/fynode/home-5/).

La referencia se utilizará con alta fidelidad en estructura, composición, tipografía, proporciones, separación, tarjetas, banners y comportamiento responsive. La implementación será propia y empleará contenido y recursos autorizados de MJ CREART.

La inspección en navegador realizada el 24 de noviembre de 2026 identificó:

- Franja superior oscura y navegación superpuesta al hero.
- Dos fondos de video con reproducción automática, sin audio y en bucle.
- Tipografía Inter con una jerarquía amplia; el título principal observado en el viewport de escritorio utilizó 126 px y peso 700. Es una medida de esa vista, no un valor fijo para todas las pantallas.
- Introducción editorial de dos columnas, categorías en superficies grises claras y banners de gran tamaño.
- Una composición de video con tarjeta de producto superpuesta, catálogo por pestañas, banners dobles, testimonios, contenido editorial, beneficios y footer oscuro.
- En móvil, cabecera compacta, categorías visibles de dos en dos y navegación inferior fija.

Se preparará una correspondencia de secciones para impresoras, servicios e insumos. En la primera etapa, los CTA comerciales dirigirán a WhatsApp. Carrito, pagos y cuenta de comprador se activarán en su etapa funcional, evitando controles que aparenten estar disponibles sin estar implementados. Testimonios y cifras solo se publicarán con información real.

### 7.1 Componentes y rutas

Componentes principales: franja informativa, header, navegación móvil, buscador, hero, tarjeta de categoría, banner editorial, tarjeta de artículo, galería, filtros, paginación, relacionados, CTA de WhatsApp y footer.

| Ruta | Función |
|---|---|
| `/` | Inicio |
| `/productos/` | Impresoras y equipos |
| `/productos/categoria/[slug]/` | Categoría de impresoras |
| `/productos/[slug]/` | Ficha de impresora |
| `/insumos/` y rutas equivalentes | Catálogo y fichas de insumos |
| `/servicios/` y `/servicios/[slug]/` | Listado y ficha de servicio |
| `/nosotros/`, `/contacto/` | Empresa y atención |
| `/buscar/` | Resultados de búsqueda |
| `/admin/` | Administración protegida de Payload |

Se construirán estados de carga, error, vacío, interacción y contenido extenso. La revisión visual comparará secciones completas a las mismas anchuras; no bastará con reproducir el primer bloque.

## 8. Rendimiento caché y búsqueda

El catálogo público combinará generación previa o renderizado de servidor con caché según las capacidades verificadas del adaptador. La navegación interactiva se concentrará en los componentes que la necesitan.

### 8.1 Caché

- Contenido público cacheable: inicio, categorías, fichas publicadas y archivos versionados.
- Invalidación después de publicar, archivar o modificar datos relevantes, incluidos relacionados y listados afectados.
- Panel, sesiones, borradores y datos personales fuera de cachés públicas compartidas.
- Futuras validaciones de precio final, stock, pagos y pedidos se resolverán en servidor con datos consistentes.
- La caché de aplicación, la caché de imágenes y una eventual caché de consultas tendrán políticas distintas.
- Si se utiliza Hyperdrive, se desactivará la caché de consultas donde pueda comprometer consistencia o autorización.

No se añadirá Redis como requisito inicial. La persistencia de la caché de Next.js en Workers se configurará siguiendo la versión de OpenNext elegida; no se asumirá que el comportamiento en Node.js local se reproduce automáticamente en producción.

### 8.2 Búsqueda

Se definirá un contrato de búsqueda independiente de la interfaz. La primera implementación utilizará PostgreSQL, campos indexados, filtros permitidos y paginación acotada.

El buscador dedicado será una proyección derivada del catálogo, no su fuente principal. Se incorporará al necesitar relevancia avanzada, tolerancia a errores, facetas complejas o ante resultados medidos insuficientes. La sincronización contemplará publicaciones, retiros, reintentos y reconstrucción completa del índice.

### 8.3 Medios SEO y accesibilidad

Las imágenes se servirán a tamaños adecuados para tarjetas, fichas y banners, con dimensiones reservadas y carga diferida cuando corresponda. Los videos tendrán poster, formatos y compresión apropiados, política de carga y alternativa de movimiento reducido. No se descargarán ambos videos pesados indiscriminadamente al abrir el inicio.

R2 almacena objetos; el procesamiento y entrega optimizada de medios requiere configuración adicional. El pipeline se validará específicamente en Workers, sin presuponer soporte de dependencias nativas de procesamiento. Si se requiere un servicio adicional como Cloudflare Images, se revisará su costo antes de incorporarlo.

SEO: HTML con contenido principal, títulos y descripciones por ficha, URLs estables, sitemap, canonical, metadatos sociales y datos estructurados basados en información real. No indexar búsquedas internas, combinaciones arbitrarias de filtros ni entornos de revisión.

Objetivos de calidad: WCAG 2.2 AA en recorridos principales y Core Web Vitals buenos en visitas reales. Las pruebas previas al lanzamiento medirán rendimiento de laboratorio; no sustituyen la medición posterior con usuarios.

## 9. Colas integraciones y evolución

Las llamadas a ERP o CRM se implementarán con adaptadores por proveedor. Los módulos centrales dependerán de operaciones del negocio, no de campos o SDK particulares de esos sistemas.

| Aspecto | Política |
|---|---|
| Autoridad del dato | Definir quién controla productos, precios, stock, clientes y pedidos antes de sincronizar |
| Identificadores | Relacionar ID interno con ID externo sin sustituir la identidad del ecommerce |
| Consistencia | Transacciones para cambios internos relacionados; compensación o conciliación para efectos externos |
| Entrega | Asumir que un evento puede recibirse más de una vez y diseñar consumidores idempotentes |
| Fallos | Reintentos acotados con espera progresiva, registro y cola de fallos cuando corresponda |
| Contratos | Payloads versionados y validación de mensajes entrantes |
| Recuperación | Consulta de estado, reproceso controlado y conciliación |

Para eventos críticos, el patrón outbox permitirá guardar el cambio comercial y el evento pendiente en una misma transacción. Un despachador publicará los eventos al transporte elegido. Se reconocerán únicamente después de su procesamiento y se manejará explícitamente la expiración de mensajes.

Cloudflare Queues es el candidato natural al requerir colas; sus cuotas y retención se verificarán al implementarlo. Mientras no existan trabajos asíncronos necesarios, no se contratará infraestructura adicional. El trabajo no se dejará en promesas no esperadas después de responder una petición HTTP.

### 9.1 Separación de servicios

Se evaluará extraer un módulo cuando necesite escalado, equipo, disponibilidad o ciclo de publicación independientes. Los primeros candidatos podrían ser integración empresarial, procesamiento de medios o búsqueda. La extracción necesitará contratos, manejo de fallos y una decisión sobre propiedad de los datos; no será un cambio automático sin costo.

El futuro ERP o sistema de gestión tendrá su alcance propio. No se permitirá que distintos sistemas actualicen stock o precios sin una autoridad y política de sincronización definidas.

## 10. Entornos y despliegue

### 10.1 Local

- Next.js y Payload con Node.js y dependencias versionadas.
- PostgreSQL en Docker, alineado con la versión objetivo de producción.
- Archivos locales ignorados por Git y datos de prueba claramente identificados.
- Variables privadas en archivos locales excluidos del repositorio; ejemplo de variables sin secretos cuando se configure el entorno.
- Pruebas de permisos, migraciones y operaciones de catálogo.
- Pruebas tempranas del resultado compilado en `workerd` mediante OpenNext y Wrangler.

No se necesita modificar DNS ni utilizar la base de datos de producción para el desarrollo habitual. Si posteriormente hacen falta servicios adicionales de Supabase, se podrá incorporar su entorno local.

### 10.2 Pruebas y producción

| Recurso | Desarrollo local | Pruebas | Producción |
|---|---|---|---|
| Aplicación | Next.js en Node.js y preview Workers | Worker de pruebas | Worker del dominio comercial |
| BD | PostgreSQL local | Proyecto o BD de desarrollo separada | PostgreSQL Supabase |
| Archivos | Carpeta local o emulación R2 | Bucket de pruebas | Bucket R2 comercial |
| Secretos | Variables privadas locales | Secretos de pruebas | Secretos de producción |
| Integraciones futuras | Simuladas | Sandbox del proveedor | Credenciales autorizadas de producción |

Las previsualizaciones no utilizarán credenciales de escritura de producción. Los entornos de revisión tendrán control de acceso y no se indexarán.

### 10.3 Ruta de despliegue aprobada para validar

**Next.js convencional + Payload -> OpenNext -> Cloudflare Workers.**

Cloudflare publica actualmente vinext como ruta recomendada general, pero continúa documentando OpenNext como alternativa. Este proyecto conserva Next.js convencional; no incorporará vinext ni Vite sin una decisión explícita del propietario. Las recomendaciones o comandos de un generador no deberán cambiar silenciosamente esta selección.

Workers no es un servidor Node.js completo. Se configurarán la compatibilidad de Node.js, la fecha de compatibilidad, los bindings y los recursos exigidos por las versiones seleccionadas. Se revisarán bibliotecas con binarios nativos, acceso al sistema de archivos, tamaño del bundle, inicialización, CPU y memoria.

Para PostgreSQL se evaluará Hyperdrive. Si se utiliza, la conexión de origen será la conexión directa de Supabase indicada por su documentación; Hyperdrive gestionará el pooling. Si se elige otra ruta, se validará explícitamente el pool compatible con el driver y el entorno. Las migraciones usarán una conexión administrativa apropiada desde un proceso controlado.

Los medios públicos podrán utilizar un subdominio del dominio existente. Las escrituras a R2 seguirán autenticadas. Archivos privados de futuros clientes, como diseños para personalización, requerirán almacenamiento y permisos separados de las imágenes públicas del catálogo.

### 10.4 Prueba técnica obligatoria antes de completar la web

1. Construir una combinación soportada de Next.js, Payload y OpenNext.
2. Abrir una página pública y el panel administrativo en el preview de Workers.
3. Iniciar y cerrar sesión; comprobar roles, cookies y persistencia de sesión.
4. Crear, leer, modificar y archivar un artículo en PostgreSQL.
5. Comprobar borradores y evitar lectura pública de datos no publicados.
6. Subir, mostrar y eliminar una imagen con el adaptador del entorno.
7. Probar migraciones, consultas con pooling y manejo de fallos.
8. Verificar caché e invalidación del contenido publicado.
9. Medir memoria, CPU, inicialización y tamaño del resultado de construcción.
10. Repetir un ensayo en un Worker de pruebas cuando se autorice la configuración externa.

La prueba se considera aprobada cuando estos recorridos funcionan y sus límites quedan registrados. Si una incompatibilidad bloquea el stack, se documentará la evidencia y la alternativa antes de cambiar framework o proveedor. Tampoco se garantiza que Payload quepa en Workers Free: la compatibilidad funcional y la suficiencia de las cuotas son verificaciones distintas.

## 11. Publicación mantenimiento y recuperación

Flujo previsto: cambio local -> verificaciones -> construcción de producción -> entorno de pruebas -> revisión -> respaldo y migración controlada si corresponde -> publicación -> comprobaciones posteriores.

Se automatizarán comprobación de tipos, revisión estática, pruebas relevantes y build. Las pruebas incluirán integración con PostgreSQL y recorridos de navegación, administración y consultas por WhatsApp. La regresión visual comparará las páginas con la referencia a anchuras acordadas.

Las migraciones de producción no se ejecutarán desde peticiones de visitantes. Cuando una publicación requiera cambios de esquema, se preferirán cambios compatibles entre versiones. Volver al Worker anterior no revierte automáticamente la base de datos.

Se mantendrán respaldos recuperables de PostgreSQL y una estrategia para originales de medios. Se realizará una prueba de restauración. El plan concreto de retención y los objetivos de recuperación se definirán antes del lanzamiento según el volumen y costo aceptados.

La observabilidad inicial incluirá errores del servidor, latencia de operaciones relevantes, fallos de conexión, fallos de subida y consumo de cuotas. Al añadir colas se medirá también el retraso y los mensajes fallidos. Los registros evitarán credenciales y datos personales innecesarios.

## 12. Capas gratuitas y costos

Se intentará iniciar las pruebas utilizando Workers Free, Supabase Free y las cuotas gratuitas de R2 Standard. El dominio ya está disponible. No se asume costo cero permanente ni que la capa gratuita permita ejecutar todos los recorridos.

Workers Free limita CPU por invocación; Supabase Free tiene límites de capacidad y política de pausa por inactividad; R2 requiere activar su facturación y puede cobrar excesos. Procesamiento de imágenes, correo, buscador e integraciones tienen presupuestos separados si se incorporan.

Workers Paid publica una base de USD 5 mensuales. Su contratación no se realiza mediante este documento y no elimina los demás límites del entorno. Las tarifas y cuotas se comprobarán al configurar cada servicio.

## 13. Secuencia de implementación

| Fase | Entregable y condición de salida |
|---|---|
| 0 Compatibilidad | Integración mínima y evidencia de ejecución local y en preview Workers |
| 1 Base | Organización modular, configuración local, PostgreSQL, tipos y permisos iniciales |
| 2 Sistema visual | Medidas de Fynode, recursos de MJ CREART y componentes base en escritorio y móvil |
| 3 Inicio | Hero, categorías, banners, destacados y footer con revisión visual completa |
| 4 Catálogos | Impresoras, insumos, servicios, categorías, filtros, orden y paginación |
| 5 Fichas y consultas | Galerías, especificaciones, relacionados y mensajes de WhatsApp correctos |
| 6 Administración | Flujo editorial, medios, validaciones e invalidación de caché |
| 7 Calidad | Responsive, accesibilidad, SEO, rendimiento y pruebas de seguridad funcional |
| 8 Despliegue | Pruebas externas, dominio, secretos, backups, migraciones y recuperación |
| Evolución | Ecommerce transaccional, búsqueda dedicada e integraciones según alcance aprobado |

Los módulos y roles se diseñarán desde la base; las funciones se completarán por fases. Este documento autoriza la orientación técnica, pero no sustituye la aprobación de gastos, accesos externos, publicación ni reglas comerciales pendientes.

## 14. Decisiones pendientes antes de publicar

- Combinación exacta de versiones y resultado de la prueba Workers.
- Información real de la empresa, logo, fotografías, videos y datos de contacto.
- Número de WhatsApp y visibilidad de precios y disponibilidad.
- Política de tratamiento de imágenes y videos compatible con Workers y su costo.
- Región de PostgreSQL y estrategia de conexiones medida.
- Cuotas necesarias, restauración probada y responsables de mantenimiento.
- Al activar ecommerce: impuestos, entregas, pasarela, reservas de stock, cancelaciones y responsable de cada dato frente a ERP o CRM.

## 15. Referencias oficiales

Consultadas durante la definición de arquitectura el 24 de noviembre de 2026. Las condiciones de proveedores y versiones se reconfirmarán al implementar.

- [Fynode Home 5, referencia visual](https://klbtheme.com/fynode/home-5/).
- [Payload, despliegue de producción](https://payloadcms.com/docs/production/deployment).
- [Payload, adaptador PostgreSQL y migraciones](https://payloadcms.com/docs/database/postgres).
- [Payload, controles de acceso en la API local](https://payloadcms.com/docs/local-api/access-control).
- [Payload, adaptadores de almacenamiento](https://payloadcms.com/docs/upload/storage-adapters).
- [OpenNext para Cloudflare, alcance y compatibilidad](https://opennext.js.org/cloudflare).
- [OpenNext, configuración y desarrollo](https://opennext.js.org/cloudflare/get-started).
- [Cloudflare, rutas de despliegue de Next.js](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/).
- [Cloudflare Workers, límites](https://developers.cloudflare.com/workers/platform/limits/).
- [Cloudflare Workers, precios](https://developers.cloudflare.com/workers/platform/pricing/).
- [Cloudflare Hyperdrive con Supabase](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/postgres-database-providers/supabase/).
- [Cloudflare R2, precios y cuotas](https://developers.cloudflare.com/r2/pricing/).
- [Cloudflare Queues, precios y retención](https://developers.cloudflare.com/queues/platform/pricing/).
- [Supabase, conexiones PostgreSQL](https://supabase.com/docs/guides/database/connecting-to-postgres).
- [Supabase, planes](https://supabase.com/pricing).
