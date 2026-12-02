# Despliegue de MJCREART en Cloudflare Workers

El Worker ejecuta Next.js y Payload. Hyperdrive conecta el Worker con PostgreSQL en Supabase y el binding R2 guarda las imágenes. Los comandos se ejecutan desde la raíz del proyecto con Node.js 24.22.3 o una versión compatible indicada en `package.json`.

## Crear los recursos

1. En Supabase, crea el proyecto de producción y guarda la contraseña de PostgreSQL. En **Connect**, copia la conexión directa para Hyperdrive. Si tu PC usa IPv4, copia también la conexión **Session pooler** para las migraciones y la carga inicial. Desactiva la Data API en un proyecto dedicado a Payload si no tienes otros clientes que la usen. [Conexiones de Supabase](https://supabase.com/docs/guides/database/connecting-to-postgres) · [Seguridad de la Data API](https://supabase.com/docs/guides/api/securing-your-api)
2. En Cloudflare, crea un bucket R2 y una configuración Hyperdrive con la conexión directa de Supabase. Desactiva la caché de consultas de Hyperdrive para que los cambios del CMS aparezcan al consultar el catálogo. Guarda el nombre del bucket y el ID de Hyperdrive. [R2 desde Workers](https://developers.cloudflare.com/r2/api/workers/workers-api-usage/) · [Hyperdrive con Supabase](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/postgres-database-providers/supabase/)
3. Copia `wrangler.production.example.json` a `wrangler.production.json`. Completa `name` si quieres otro nombre de Worker, `hyperdrive[0].id` y `r2_buckets[0].bucket_name`. Si administras más de una cuenta de Cloudflare, especifica también `account_id`. Inicia sesión en la cuenta que contiene esos recursos con `npx.cmd wrangler login` en Windows o `npx wrangler login` en Linux.

4. En **Workers & Pages**, registra el subdominio `workers.dev` de la cuenta antes de cargar el catálogo. Se usará para publicar el Worker después de preparar los datos. [Configuración de workers.dev](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)

## Configurar los secretos

Crea `.env.worker` con el secreto de producción. Puedes generar uno con `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Conserva ese valor para futuros despliegues.

```dotenv
PAYLOAD_SECRET=PEGA_EL_SECRETO_GENERADO
```

Para notificaciones por correo, agrega `RESEND_API_KEY` y `CONTACT_EMAIL_FROM` a `.env.worker` y configura el destinatario en Payload. La recuperación de contraseña usa otro adaptador y sigue pendiente de configuración.

Crea `.env.deploy` con la conexión PostgreSQL directa o **Session pooler** de Supabase por el puerto `5432`. En el panel de Supabase, abre **Database → Settings → SSL Configuration → Download Certificate** y guarda el certificado raíz en `.wrangler/supabase-ca.crt`. Agrega `sslmode=verify-full` y `sslrootcert=.wrangler/supabase-ca.crt` a la URL para verificar el certificado y el nombre del servidor. Codifica los caracteres reservados de la contraseña en la URL. [Guía SSL de Supabase](https://supabase.com/docs/guides/platform/ssl-enforcement) Las credenciales del administrador se usan solamente si la tabla de usuarios está vacía.

```dotenv
DATABASE_URL=postgresql://postgres.REFERENCIA:CONTRASENA@HOST_POOLER:5432/postgres?sslmode=verify-full&sslrootcert=.wrangler/supabase-ca.crt
PAYLOAD_ADMIN_EMAIL=correo_del_administrador@example.com
PAYLOAD_ADMIN_PASSWORD=CONTRASENA_LARGA_Y_UNICA
```

Git excluye ambos archivos. El despliegue envía únicamente los secretos de `.env.worker`. El Worker obtiene la conexión a PostgreSQL a través del binding Hyperdrive. Conserva la contraseña inicial en tu gestor de contraseñas y elimina `PAYLOAD_ADMIN_PASSWORD` de `.env.deploy` tras verificar el acceso.

## Preparar los datos y desplegar

Desde PowerShell o CMD ejecuta:

```text
npm.cmd ci
npm.cmd run payload:migrate:production
npm.cmd run payload:seed:production
```

- `payload:migrate:production` aplica el esquema a la base elegida en `.env.deploy`. En una base que ya contiene datos, prepara un respaldo antes de aplicar cambios de esquema.
- `payload:seed:production` verifica el bucket y usa Wrangler para subir las imágenes directamente a R2. Crea el primer administrador desde la CLI y carga los productos, categorías, tecnologías y servicios del repositorio. Los importadores omiten los registros que ya existen. Los datos creados previamente en otra base requieren un traslado aparte.

## Publicar desde GitHub Actions

El flujo **Cloudflare Workers** se ejecuta manualmente en Linux. Es la opción recomendada desde Windows si OpenNext falla creando enlaces simbólicos. Sube los cambios del proyecto a la rama `main` y abre **Settings → Secrets and variables → Actions**.

| Tipo | Nombre | Valor |
| --- | --- | --- |
| Secreto | `CLOUDFLARE_ACCOUNT_ID` | ID de la cuenta de Cloudflare |
| Secreto | `CLOUDFLARE_API_TOKEN` | Token con permiso para editar Workers en esa cuenta |
| Secreto | `PAYLOAD_SECRET` | El mismo secreto que configuraste en `.env.worker` |
| Variable | `CLOUDFLARE_R2_BUCKET` | Nombre del bucket R2 |
| Variable | `CLOUDFLARE_HYPERDRIVE_ID` | ID de Hyperdrive |
| Variable opcional | `CLOUDFLARE_WORKER_NAME` | Nombre del Worker. Por defecto, `mjcreart` |
| Secreto opcional | `RESEND_API_KEY` | API key de Resend |
| Variable opcional | `CONTACT_EMAIL_FROM` | Remitente verificado en Resend |

En **Actions → Cloudflare Workers → Run workflow**, ejecuta primero con **Publicar el Worker de producción** desmarcado. Cuando la comprobación pase y la base esté preparada, vuelve a ejecutarlo desde `main` con esa opción marcada. Subir un commit no activa el despliegue. [Autenticación de Cloudflare en GitHub Actions](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/)

### Alternativa desde Linux o WSL

Con Node.js y las dependencias instaladas en ese entorno, ejecuta `npm run cloudflare:check` para compilar y simular el despliegue. Luego ejecuta `npm run cloudflare:deploy` para publicar con `wrangler.production.json` y `.env.worker`. [CLI de OpenNext](https://opennext.js.org/cloudflare/cli) · [Secretos de Workers](https://developers.cloudflare.com/workers/configuration/secrets/)

En la URL `workers.dev` comprueba el inicio, el catálogo y las fichas. Entra en `/admin` y prueba guardar un producto, cargar y leer una imagen y recibir una consulta del formulario. Revisa los logs del Worker y los límites del plan antes de conectar el dominio. [Límites de Workers](https://developers.cloudflare.com/workers/platform/limits/)
