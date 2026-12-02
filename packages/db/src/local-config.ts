export function readLocalDatabaseConfig(env: NodeJS.ProcessEnv = process.env): {
  environment: "dev" | "test";
  connectionString: string;
} {
  const environment = env.SIMLAB_DB_ENV;
  if (environment !== "dev" && environment !== "test") {
    throw new Error("Selecione SIMLAB_DB_ENV=dev ou SIMLAB_DB_ENV=test.");
  }

  const connectionString = env.SIMLAB_DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error(
      "Defina SIMLAB_DATABASE_URL com a URL do PostgreSQL local.",
    );
  }

  let url: URL;
  try {
    url = new URL(connectionString);
  } catch {
    throw new Error("SIMLAB_DATABASE_URL deve ser uma URL PostgreSQL válida.");
  }

  const databasePath = new RegExp(`^/simlab_${environment}(?:_[a-z0-9_]+)?$`);
  if (
    !["postgres:", "postgresql:"].includes(url.protocol) ||
    !["127.0.0.1", "[::1]", "localhost"].includes(url.hostname) ||
    !databasePath.test(url.pathname) ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      `Use uma URL PostgreSQL em loopback para simlab_${environment}, sem parâmetros.`,
    );
  }

  return { environment, connectionString };
}
