import { resolve } from "node:path";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import * as schema from "./schema";

export type SimlabDatabase = NodePgDatabase<typeof schema> & { $client: Pool };

export function createDatabase(connectionString: string): {
  pool: Pool;
  db: SimlabDatabase;
} {
  const pool = new Pool({ connectionString, connectionTimeoutMillis: 5000 });
  return { pool, db: drizzle(pool, { schema }) };
}

export async function migrateDatabase(db: SimlabDatabase): Promise<void> {
  const client = await db.$client.connect();

  try {
    // A leitura do histórico pelo Drizzle ocorre antes da transação da migração.
    await client.query("SELECT pg_advisory_lock(hashtextextended($1, 0))", [
      "simlab-cloud:drizzle-migrations",
    ]);
    await migrate(drizzle(client), {
      migrationsFolder: resolve(__dirname, "../drizzle"),
    });
  } finally {
    // Encerrar esta conexão libera o lock mesmo se a migração falhar.
    client.release(true);
  }
}
