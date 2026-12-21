import { Pool, type QueryResult, type QueryResultRow } from "pg";
import { AppServiceError } from "@/services/auth/crypto";

interface GlobalPostgresHolder {
  __saanjhPgPool?: Pool;
  __saanjhPgConnectionString?: string;
}

const globalPg = globalThis as typeof globalThis & GlobalPostgresHolder;

function isUnitTestWithoutPg(): boolean {
  return (
    (process.env.NODE_ENV === "test" || Boolean(process.env.VITEST)) &&
    process.env.SAANJH_ENABLE_PG_IN_TESTS !== "true"
  );
}

/**
 * Resolves the PostgreSQL connection string from DATABASE_URL or standard PG* env vars.
 */
export function getPostgresConnectionString(): string | null {
  if (process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0) {
    return process.env.DATABASE_URL.trim();
  }

  const host = process.env.PGHOST;
  const database = process.env.PGDATABASE;
  const user = process.env.PGUSER;
  if (host && database && user) {
    const port = process.env.PGPORT || "5432";
    const password = process.env.PGPASSWORD
      ? `:${encodeURIComponent(process.env.PGPASSWORD)}`
      : "";
    return `postgresql://${encodeURIComponent(user)}${password}@${host}:${port}/${encodeURIComponent(database)}`;
  }

  return null;
}

/**
 * True when PostgreSQL credentials are configured and active for the current runtime.
 * Disabled automatically during isolated Vitest unit runs unless SAANJH_ENABLE_PG_IN_TESTS=true.
 */
export function isPostgresConfigured(): boolean {
  if (isUnitTestWithoutPg()) {
    return false;
  }
  return Boolean(getPostgresConnectionString());
}

/**
 * Returns a server-only singleton pg.Pool reused across Next.js route workers / HMR reloads.
 * Never import this file into client components.
 */
export function getPostgresPool(): Pool {
  if (typeof window !== "undefined") {
    throw new AppServiceError(
      "PostgreSQL pool cannot be used in browser bundles.",
      500,
      "SERVER_ONLY_VIOLATION"
    );
  }

  const connectionString = getPostgresConnectionString();
  if (!connectionString) {
    throw new AppServiceError(
      "PostgreSQL DATABASE_URL is not configured.",
      503,
      "DATABASE_NOT_CONFIGURED"
    );
  }

  if (
    !globalPg.__saanjhPgPool ||
    globalPg.__saanjhPgConnectionString !== connectionString
  ) {
    if (globalPg.__saanjhPgPool) {
      void globalPg.__saanjhPgPool.end().catch(() => undefined);
    }

    globalPg.__saanjhPgPool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });
    globalPg.__saanjhPgConnectionString = connectionString;
  }

  return globalPg.__saanjhPgPool;
}

export async function queryPostgres<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  const pool = getPostgresPool();
  return pool.query<T>(text, params);
}

export interface PostgresHealthStatus {
  configured: boolean;
  connected: boolean;
  database?: string;
  serverVersion?: string;
  publicTableCount?: number;
  error?: string;
}

export async function checkPostgresHealth(): Promise<PostgresHealthStatus> {
  if (!isPostgresConfigured()) {
    return { configured: false, connected: false };
  }

  try {
    const res = await queryPostgres<{
      db: string;
      version: string;
      table_count: number;
    }>(
      `SELECT
         current_database() AS db,
         current_setting('server_version') AS version,
         (SELECT count(*)::int FROM information_schema.tables WHERE table_schema = 'public') AS table_count`
    );
    const row = res.rows[0];
    return {
      configured: true,
      connected: true,
      database: row?.db,
      serverVersion: row?.version,
      publicTableCount: row?.table_count,
    };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      error: err instanceof Error ? err.message : "Unknown PostgreSQL error",
    };
  }
}

export async function closePostgresPool(): Promise<void> {
  if (globalPg.__saanjhPgPool) {
    const pool = globalPg.__saanjhPgPool;
    globalPg.__saanjhPgPool = undefined;
    globalPg.__saanjhPgConnectionString = undefined;
    await pool.end();
  }
}
