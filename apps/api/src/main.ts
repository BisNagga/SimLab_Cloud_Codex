import { createApp } from "./app";
import { readOidcConfig } from "./auth";

async function bootstrap(): Promise<void> {
  const host = process.env.API_HOST?.trim() || "127.0.0.1";
  const port = Number(process.env.API_PORT ?? "3001");

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("API_PORT inválida.");
  }

  const app = await createApp(undefined, {
    databaseUrl: process.env.SIMLAB_DATABASE_URL?.trim(),
    oidc: readOidcConfig(),
  });
  app.enableShutdownHooks();
  await app.listen(port, host);
}

void bootstrap().catch(() => {
  console.error(
    "Falha ao iniciar a API. Verifique configurações de rede, banco e OIDC.",
  );
  process.exitCode = 1;
});
