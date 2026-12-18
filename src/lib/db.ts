import type { Pool } from "pg";

type Row = Record<string, any>;
interface Driver {
  query<T extends Row = Row>(sql: string, params?: unknown[]): Promise<T[]>;
  exec(sql: string): Promise<void>;
}

const g = globalThis as unknown as { __db?: Promise<Driver>; __dbReady?: Promise<void> };

async function createDriver(): Promise<Driver> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { Pool } = await import("pg");
    const local = /localhost|127\.0\.0\.1/.test(url);
    const pool: Pool = new Pool({
      connectionString: url,
      max: 3,
      ssl: local ? undefined : { rejectUnauthorized: false },
    });
    return {
      async query(sql, params = []) {
        const r = await pool.query(sql, params as any[]);
        return r.rows;
      },
      async exec(sql) {
        await pool.query(sql);
      },
    };
  }
  // Local development / tests: embedded Postgres (PGlite) with pgvector.
  const { PGlite } = await import("@electric-sql/pglite");
  const { vector } = await import("@electric-sql/pglite-pgvector");
  const dir = process.env.PGLITE_DIR === "memory" ? undefined : process.env.PGLITE_DIR || "./.data/pglite";
  if (dir) (await import("node:fs")).mkdirSync(dir, { recursive: true });
  const db = dir ? new PGlite(dir, { extensions: { vector } }) : new PGlite({ extensions: { vector } });
  return {
    async query(sql, params = []) {
      const r = await db.query(sql, params as any[]);
      return r.rows as any[];
    },
    async exec(sql) {
      await db.exec(sql);
    },
  };
}

async function driver(): Promise<Driver> {
  if (!g.__db) g.__db = createDriver().catch((e) => { g.__db = undefined; throw e; });
  const d = await g.__db;
  // PGlite has no separate migration step, so create tables on first use.
  if (!process.env.DATABASE_URL && !g.__dbReady) {
    const { migrate } = await import("./migrate");
    g.__dbReady = migrate(d).catch((e) => { g.__dbReady = undefined; throw e; });
  }
  if (g.__dbReady) await g.__dbReady;
  return d;
}

export async function query<T extends Row = Row>(sql: string, params: unknown[] = []): Promise<T[]> {
  return (await driver()).query<T>(sql, params);
}

export async function one<T extends Row = Row>(sql: string, params: unknown[] = []): Promise<T | null> {
  const rows = await query<T>(sql, params);
  return rows[0] ?? null;
}

export async function rawDriver(): Promise<Driver> {
  if (!g.__db) g.__db = createDriver();
  return g.__db;
}

export function toVector(v: number[]): string {
  return "[" + v.map((x) => (Number.isFinite(x) ? x.toFixed(6) : "0")).join(",") + "]";
}

export type { Driver };
