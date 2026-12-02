import { readApiConfig } from "@simlab/config";
import { createApp } from "./app";

async function bootstrap(): Promise<void> {
  const { host, port, databaseUrl, oidc } = readApiConfig();
  const app = await createApp(undefined, { databaseUrl, oidc });
  app.enableShutdownHooks();
  await app.listen(port, host);
}

void bootstrap().catch(() => {
  console.error(
    "Falha ao iniciar a API. Verifique configurações de rede, banco e OIDC.",
  );
  process.exitCode = 1;
});
