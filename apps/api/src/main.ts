import { createApp } from "./app";

async function bootstrap(): Promise<void> {
  const host = process.env.API_HOST?.trim() || "127.0.0.1";
  const port = Number(process.env.API_PORT ?? "3001");

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("API_PORT inválida.");
  }

  const app = await createApp();
  await app.listen(port, host);
}

void bootstrap().catch(() => {
  console.error("Falha ao iniciar a API. Verifique API_HOST e API_PORT.");
  process.exitCode = 1;
});
