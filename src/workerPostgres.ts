import { getCloudflareContext } from '@opennextjs/cloudflare'
import pg, { type Pool, type PoolClient, type PoolConfig } from 'pg'

type ConnectCallback = Parameters<Pool['connect']>[0]

class WorkerPool extends pg.Pool {
  private readonly requestPools = new WeakMap<object, Pool>()

  constructor(private readonly config: PoolConfig) {
    super(config)
  }

  override connect(): Promise<PoolClient>
  override connect(callback: ConnectCallback): void
  override connect(callback?: ConnectCallback): Promise<PoolClient> | void {
    const { ctx, env } = getCloudflareContext()
    const { HYPERDRIVE, DATABASE_URL } = env as {
      HYPERDRIVE?: { connectionString: string }
      DATABASE_URL?: string
    }
    const connectionString = HYPERDRIVE?.connectionString || DATABASE_URL?.trim()
    if (!connectionString) {
      const error = new Error('Configura HYPERDRIVE en Workers o DATABASE_URL para la vista previa local.')
      if (callback) return callback(error, undefined, () => {})
      return Promise.reject(error)
    }

    // Payload caches its adapter. Scope PostgreSQL sockets to the current Worker request.
    let pool = this.requestPools.get(ctx)
    if (!pool) {
      pool = new pg.Pool({ ...this.config, connectionString, maxUses: 1 })
      this.requestPools.set(ctx, pool)
    }
    if (callback) return pool.connect(callback)
    return pool.connect()
  }
}

export const workerPostgres = { ...pg, Pool: WorkerPool }
