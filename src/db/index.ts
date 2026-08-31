import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL;

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

// Pool dibuat secara lazy tanpa melempar error saat impor modul.
// Hal ini agar `next build` (Collecting page data) tetap berhasil
// meskipun DATABASE_URL belum tersedia pada saat build.
// Koneksi baru benar-benar terjadi saat ada query (runtime/request).
export const pool =
  globalForDb.__arenaNextJsPostgresqlPool ??
  new Pool({
    connectionString: databaseUrl,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

export const db = drizzle(pool);
