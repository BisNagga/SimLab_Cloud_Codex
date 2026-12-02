import { createDatabase, migrateDatabase } from "./database";
import { seedDatabase } from "./fixtures";
import { readLocalDatabaseConfig } from "./local-config";

async function main(): Promise<void> {
  const command = process.argv[2];
  if (command !== "migrate" && command !== "seed") {
    throw new Error("Selecione migrate ou seed.");
  }

  const { connectionString, environment } = readLocalDatabaseConfig();
  const { pool, db } = createDatabase(connectionString);
  try {
    if (command === "migrate") {
      await migrateDatabase(db);
      console.log(`Migrações aplicadas em ${environment}.`);
    } else {
      await seedDatabase(db);
      console.log(`Fixtures sintéticas carregadas em ${environment}.`);
    }
  } catch {
    throw new Error(`Falha ao executar ${command} no banco ${environment}.`);
  } finally {
    await pool.end();
  }
}

void main().catch((error: unknown) => {
  console.error(
    error instanceof Error ? error.message : "Falha no comando de banco.",
  );
  process.exitCode = 1;
});
