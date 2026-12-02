import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'

const configPath = 'wrangler.production.json'
const workerEnvPath = '.env.worker'
const deployEnvPath = '.env.deploy'
const openNext = 'node_modules/@opennextjs/cloudflare/dist/cli/index.js'
const payload = 'node_modules/payload/bin.js'
const wrangler = 'node_modules/wrangler/bin/wrangler.js'

function read(path) {
  try {
    return readFileSync(path, 'utf8').replace(/^\uFEFF/, '')
  } catch (error) {
    if (error.code === 'ENOENT') throw new Error(`Falta ${path}. Consulta documentos/DEPLOY_CLOUDFLARE.md.`)
    throw error
  }
}

function productionConfig() {
  const config = JSON.parse(read(configPath))
  const bucket = config.r2_buckets?.find(({ binding }) => binding === 'R2')
  const hyperdrive = config.hyperdrive?.find(({ binding }) => binding === 'HYPERDRIVE')
  if (!config.name || config.name === 'mjcreart-local' || !bucket?.bucket_name
    || ['reemplazar-bucket-r2', 'mjcreart-local'].includes(bucket.bucket_name)
    || !/^[a-f\d]{32}$/i.test(hyperdrive?.id || '') || /^0{32}$/.test(hyperdrive.id)) {
    throw new Error('Completa el nombre del Worker, el bucket R2 y el ID de Hyperdrive en wrangler.production.json.')
  }
  return bucket
}

function run(script, args, env = process.env) {
  const result = spawnSync(process.execPath, [script, ...args], { env, stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error(`El comando ${args[0]} terminó con error. Revisa la salida anterior.`)
}

try {
  const action = process.argv[2]
  if (!['deploy', 'migrate', 'seed'].includes(action)) throw new Error('Indica deploy, migrate o seed.')

  const workerEnv = parseEnv(read(workerEnvPath))
  const secret = workerEnv.PAYLOAD_SECRET
  if (!secret || secret.length < 32 || secret !== secret.trim() || secret === 'replace-with-a-long-random-secret') {
    throw new Error('Configura un PAYLOAD_SECRET aleatorio de al menos 32 caracteres en .env.worker.')
  }
  if (Object.keys(workerEnv).some((key) => !['PAYLOAD_SECRET', 'RESEND_API_KEY', 'CONTACT_EMAIL_FROM'].includes(key))) {
    throw new Error('.env.worker solo admite PAYLOAD_SECRET, RESEND_API_KEY y CONTACT_EMAIL_FROM.')
  }

  if (action === 'deploy') {
    productionConfig()
    run(openNext, ['build', '--config', configPath])
    run(openNext, ['deploy', '--config', configPath, '--secrets-file', workerEnvPath], {
      ...process.env,
      PAYLOAD_SECRET: secret,
      // OpenNext opens Wrangler's local proxy while preparing the upload.
      CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE: 'postgresql://build@127.0.0.1:1/mjcreart_build',
    })
  } else {
    const deployEnv = parseEnv(read(deployEnvPath))
    const url = URL.parse(deployEnv.DATABASE_URL || '')
    const supabaseHost = url && (/^db\.[a-z\d]+\.supabase\.co$/i.test(url.hostname)
      || /^[a-z\d-]+\.pooler\.supabase\.com$/i.test(url.hostname))
    if (!supabaseHost || !['postgres:', 'postgresql:'].includes(url.protocol) || !url.password
      || (url.port && url.port !== '5432') || ['host', 'port'].some((key) => url.searchParams.has(key))) {
      throw new Error('DATABASE_URL debe ser la conexión directa o Session pooler de Supabase por el puerto 5432.')
    }
    if (!['require', 'verify-ca', 'verify-full'].includes(url.searchParams.get('sslmode'))) {
      throw new Error('Agrega sslmode=require o un modo de verificación TLS a DATABASE_URL.')
    }
    const env = { ...process.env, NODE_ENV: 'production', DATABASE_URL: url.href, PAYLOAD_SECRET: secret }
    delete env.ALLOW_FIRST_ADMIN_SETUP
    delete env.PAYLOAD_R2_SEED_BUCKET
    delete env.PAYLOAD_DROP_DATABASE

    if (action === 'migrate') {
      run(payload, ['migrate'], env)
    } else {
      const bucket = productionConfig()
      run(wrangler, ['r2', 'bucket', 'info', bucket.bucket_name, '--config', configPath])
      run(payload, ['run', 'scripts/seed-production.ts'], {
        ...env,
        PAYLOAD_R2_SEED_BUCKET: bucket.bucket_name,
        PAYLOAD_ADMIN_EMAIL: deployEnv.PAYLOAD_ADMIN_EMAIL || '',
        PAYLOAD_ADMIN_PASSWORD: deployEnv.PAYLOAD_ADMIN_PASSWORD || '',
      })
    }
  }
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
