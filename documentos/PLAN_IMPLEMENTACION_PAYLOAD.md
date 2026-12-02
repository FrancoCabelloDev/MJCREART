# Plan de implementación del backend y CMS de MJ CREART

> Este documento registra la etapa que usó Cloudflare D1. La aplicación actual usa PostgreSQL. La configuración vigente está en [PAYLOAD_DESARROLLO.md](PAYLOAD_DESARROLLO.md).

## 1. Objetivo y alcance

Integrar Payload CMS al proyecto existente para que el dueño o el personal autorizado pueda administrar el contenido de la web sin modificar código. El sitio conservará el diseño actual; el panel controlará sus contenidos y opciones de publicación. Cambios estructurales de diseño o funciones nuevas requerirán desarrollo adicional.

El alcance incluye productos, stock, códigos, imágenes, categorías, tecnologías, insumos, servicios, contenido de las páginas, datos de la empresa, usuarios y consultas de contacto.

## 2. Situación actual

El proyecto cuenta con una página de inicio, catálogo con filtros, fichas individuales, página de servicios y página de contacto. La información del catálogo y los servicios está definida en archivos del proyecto; el formulario de contacto todavía está desactivado.

En el momento de elaborar este plan hay 10 equipos y 3 insumos registrados. Cinco equipos tienen imágenes asociadas. Es necesario comprobar esta información nuevamente al iniciar la migración, ya que el contenido puede cambiar.

## 3. Arquitectura propuesta

```mermaid
flowchart TD
    A[Dueño o encargado] --> B[Panel privado de Payload CMS]
    B --> C[Cloudflare D1: datos y contenidos]
    B --> D[Cloudflare R2: imágenes y archivos]
    E[Visitantes] --> F[Web pública: Next.js en Workers]
    F --> B
    F --> G[Consulta por WhatsApp]
    F --> H[Formulario de contacto]
    H --> B
    H --> I[Servicio de correo por definir]
```

- **Next.js:** página pública y ejecución de las funciones del sitio.
- **Payload CMS:** panel administrativo, contenido, usuarios y permisos.
- **Cloudflare Workers:** ejecución de la aplicación.
- **Cloudflare D1:** almacenamiento de productos, servicios, configuración y consultas.
- **Cloudflare R2:** almacenamiento persistente de imágenes y archivos.
- **Servicio de correo:** notificaciones del formulario y recuperación de acceso, sujeto a configuración.

Payload y la web se integrarán en el proyecto actual. Antes de tomar decisiones definitivas de despliegue se verificará la compatibilidad de las versiones y se probarán autenticación, consultas y carga de imágenes en Workers. La capa gratuita tiene límites de uso y CPU: su suficiencia para este proyecto debe comprobarse con la implementación real.

## 4. Panel administrativo

El panel estará organizado en español, con formularios sencillos, mensajes de validación y campos obligatorios claramente identificados. Se incluirán ayudas breves y ejemplos cuando faciliten el uso.

Secciones propuestas:

1. Productos e insumos.
2. Categorías y tecnologías.
3. Imágenes y archivos.
4. Servicios.
5. Página de inicio y contenido general.
6. Información de la empresa.
7. Consultas recibidas.
8. Usuarios y permisos.

El encargado podrá guardar borradores, revisar una vista previa, publicar y ocultar contenido. Al finalizar se entregará una guía breve de uso y se realizará una prueba del flujo con una cuenta de editor.

## 5. Productos, maquinaria e insumos

Cada producto tendrá los siguientes campos:

- Código único.
- Nombre, marca y modelo.
- Categoría y tecnología.
- Descripción y características técnicas.
- Imagen principal y galería ordenada.
- Cantidad en stock y estado de disponibilidad.
- Precio opcional o indicación de consulta.
- Orden de aparición y opción de destacado.
- Estado editorial: borrador, publicado y archivado u oculto.
- Dirección pública estable de su ficha.

El panel permitirá crear, editar, duplicar, publicar, ocultar y archivar productos. Los datos publicados se reflejarán en el catálogo, la ficha individual y las secciones de inicio que correspondan. Los precios podrán quedar vacíos mientras se mantenga el modelo de cotización.

### 5.1 Stock

- Una cantidad mayor que cero mostrará la disponibilidad y la cantidad configurada.
- Una cantidad igual a cero mostrará «Agotado».
- Una cantidad no registrada mostrará «Consultar disponibilidad».
- El personal actualizará manualmente el stock al registrar entradas y ventas.
- Las consultas por WhatsApp no descontarán stock. La automatización con ventas o inventario se evaluará como una integración futura.

No se inventarán códigos ni cantidades durante la migración; los valores reales serán proporcionados por MJ CREART.

### 5.2 Consulta por WhatsApp

Cada ficha tendrá un botón «Consultar por WhatsApp» que abrirá una conversación con el número configurado para la empresa. El mensaje incluirá automáticamente el código y el nombre del producto:

> Hola, MJ CREART. Quisiera consultar por el siguiente producto:  
> Código: [código del producto]  
> Producto: [nombre del producto]  
> ¿Podrían brindarme información y confirmar su disponibilidad?

El botón permanecerá disponible también cuando el producto esté agotado. Mientras un producto migrado no tenga código real, se evitará mostrar un código inventado; el panel indicará que falta completarlo y el mensaje identificará el producto por su nombre.

## 6. Imágenes y archivos

- Permitir cargar imágenes desde computadora o celular, con validación de formato y tamaño.
- Seleccionar una imagen principal y añadir imágenes adicionales para la galería.
- Ordenar, reemplazar o retirar imágenes y agregar texto alternativo.
- Mostrar una vista previa antes de publicar.
- Optimizar imágenes para la web y conservar acceso al archivo original necesario.
- Ajustar las imágenes en las tarjetas y fichas para que se vean completas, sin recortar la maquinaria.
- Guardar archivos de producción en almacenamiento persistente y no en el sistema de archivos temporal del Worker.

## 7. Categorías y tecnologías

El panel permitirá crear y editar categorías y tecnologías, configurar sus nombres e imágenes y ordenar su aparición.

Las categorías y tecnologías alimentarán las tarjetas de «Explora por tecnología», la navegación y los filtros del catálogo. Se conservará el acceso actual a calandras y corte láser desde las secciones donde ya se muestran, definiendo sus relaciones de manera explícita.

## 8. Servicios

El panel permitirá administrar nombre, descripción, imagen, orden, estado de publicación y mensaje de consulta por WhatsApp de cada servicio.

Los cambios se reflejarán en el inicio y en la página de servicios. Se migrarán los servicios existentes: diseño gráfico, sublimación textil, estampado DTF y corte láser.

## 9. Contenido y datos de empresa

Se harán administrables los textos e imágenes principales de la página de inicio y de la sección «Nosotros», las selecciones de productos y servicios destacados y los títulos y textos de las secciones existentes.

Una configuración central contendrá:

- Dirección y enlace de Google Maps.
- Teléfonos y número de WhatsApp.
- Correos de contacto y horario de atención.
- Enlaces a las redes sociales.
- Logo e imágenes de marca.

El encabezado, la página de contacto y el pie de página leerán la misma configuración para evitar datos contradictorios.

## 10. Consultas y formulario de contacto

El formulario validará nombre, correo, asunto y mensaje en el servidor. Cada consulta se guardará en el panel con fecha y estado: nueva, en atención o atendida. El acceso a esta información estará restringido al personal autorizado.

Se incorporarán medidas contra envíos automatizados y límites de uso. Cuando se definan el proveedor y el correo destinatario, se enviará una notificación por correo. Si el correo falla, la consulta guardada seguirá disponible en el panel y no se informará falsamente que fue enviada.

## 11. Usuarios, permisos y seguridad

- **Administrador:** administra contenidos, configuración y usuarios.
- **Editor:** administra productos, imágenes, servicios y consultas según los permisos asignados; no administra usuarios ni configuraciones sensibles.
- El panel requerirá autenticación y los borradores no serán públicos.
- Se configurará recuperación de acceso cuando esté disponible el servicio de correo.
- Las claves se guardarán en variables de entorno o secretos del proveedor, fuera del código público.
- Se definirán copias de seguridad y un procedimiento de recuperación de la base de datos y las imágenes.
- Se revisarán las actualizaciones de Payload y sus dependencias, así como el monitoreo y consumo de Cloudflare.

## 12. Migración de la información existente

1. Revisar los registros actuales antes de migrar.
2. Migrar equipos e insumos con nombres, descripciones, especificaciones y categorías.
3. Asociar las cinco imágenes existentes con sus equipos.
4. Migrar categorías, tecnologías, servicios, imágenes y datos de contacto.
5. Identificar imágenes, códigos y stock pendientes, sin inventar información.
6. Conservar los enlaces actuales de las fichas y planificar redirecciones si alguno cambia.
7. Diseñar la migración para que pueda ejecutarse nuevamente sin duplicar registros.
8. Revisar los resultados antes de publicar.

Los favoritos actuales seguirán guardándose en el navegador de cada visitante; no se crearán cuentas de cliente en esta etapa.

## 13. Etapas de implementación

1. **Prueba técnica:** verificar versiones e integrar Payload con Workers, D1 y R2; probar autenticación y carga de imágenes.
2. **Panel y seguridad:** configurar usuarios, roles, permisos y biblioteca de archivos.
3. **Catálogo administrable:** crear productos, categorías, tecnologías, códigos y stock.
4. **Migración:** trasladar y revisar los datos y archivos existentes.
5. **Conexión del frontend:** integrar inicio, catálogo, búsqueda, filtros, fichas y consulta por WhatsApp.
6. **Servicios y contenido:** conectar servicios, textos, imágenes y datos centralizados de la empresa.
7. **Contacto:** implementar almacenamiento de consultas y preparar el envío de correo.
8. **Pruebas y entrega:** verificar funcionamiento, copias de seguridad, documentación y despliegue.

## 14. Pruebas de aceptación

- Un editor puede crear un producto, guardar un borrador, subir imágenes y publicar.
- Un borrador no se muestra a visitantes sin autorización.
- Un producto publicado aparece en las secciones y filtros correspondientes.
- La ficha muestra correctamente código, descripción, imágenes y stock; las imágenes se ven completas en computadora y celular.
- El botón de WhatsApp abre un mensaje con el código disponible y nombre correctos.
- Un cambio de stock se refleja en la web; cero muestra «Agotado» y un valor desconocido muestra «Consultar disponibilidad».
- Un producto oculto deja de aparecer públicamente y sus enlaces se manejan de forma adecuada.
- Los cambios de servicios y datos de contacto se reflejan en las páginas correspondientes.
- Las consultas se guardan, solo las ven usuarios autorizados y el resultado del envío de correo se informa correctamente.
- Se prueban búsqueda, filtros, enlaces, favoritos, roles, respaldo y recuperación.
- Se comprueba el funcionamiento en Cloudflare y se revisan límites de CPU, almacenamiento y operaciones.

## 15. Requisitos pendientes para producción

- Acceso a la cuenta de Cloudflare y definición del dominio.
- Identificación de las personas administradoras y editoras.
- Códigos, imágenes faltantes y cantidades reales de stock.
- Correo destinatario de consultas y proveedor de envío.
- Confirmación de la configuración y los costos según el consumo real.

La capa gratuita de Cloudflare es el punto de partida previsto, pero no se garantiza una operación permanente sin costo hasta comprobar la aplicación y su consumo reales.
