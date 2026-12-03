import { getCloudflareContext } from "@opennextjs/cloudflare";

/**
 * The bindings this site runs on.
 *
 * Typed by hand (rather than pulling in a Workers type package) so the app
 * builds with the same TypeScript setup as before.
 */

export type D1Statement = {
  bind(...values: unknown[]): D1Statement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
};

export type D1Database = {
  prepare(sql: string): D1Statement;
  batch(statements: D1Statement[]): Promise<unknown[]>;
  exec(sql: string): Promise<unknown>;
};

export type R2ObjectBody = {
  body: ReadableStream;
  size: number;
  httpMetadata?: { contentType?: string; cacheControl?: string };
};

export type R2Bucket = {
  get(key: string): Promise<R2ObjectBody | null>;
  put(
    key: string,
    value: ArrayBuffer,
    options?: { httpMetadata?: { contentType?: string; cacheControl?: string } },
  ): Promise<unknown>;
  delete(key: string): Promise<void>;
};

export type Bindings = { DB: D1Database; FILES: R2Bucket };

export async function bindings(): Promise<Bindings> {
  const { env } = await getCloudflareContext({ async: true });
  const resolved = env as unknown as Partial<Bindings>;
  if (!resolved.DB || !resolved.FILES) {
    throw new Error("The site is missing its DB (D1) or FILES (R2) binding.");
  }
  return resolved as Bindings;
}

// Every statement is idempotent, so the tables are created on first use and
// re-checked after every deploy of a fresh Worker. One statement per line:
// D1 turns the schema into a batch, and a statement may not span lines.
const SCHEMA = [
  "CREATE TABLE IF NOT EXISTS store (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS challenges (id TEXT PRIMARY KEY, code_hash TEXT NOT NULL, expires_at INTEGER NOT NULL, attempts INTEGER NOT NULL, sends INTEGER NOT NULL, last_sent_at INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL, reset_at INTEGER NOT NULL)",
];

let ready: Promise<void> | undefined;

export function ensureSchema(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      const { DB } = await bindings();
      await DB.batch(SCHEMA.map((statement) => DB.prepare(statement)));
    })().catch((error) => {
      ready = undefined;
      throw error;
    });
  }
  return ready;
}
