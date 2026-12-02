import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { createOpenApiDocument, serializeOpenApi } from "./document";

async function run(args: string[]): Promise<void> {
  const [action] = args;
  if (args.length !== 1 || (action !== "--write" && action !== "--check")) {
    throw new Error("Use o gerador OpenAPI com --write ou --check.");
  }

  const path = resolve(__dirname, "../../../../docs/api/openapi.json");
  const generated = serializeOpenApi(await createOpenApiDocument());
  if (action === "--check") {
    const current = await readFile(path, "utf8");
    if (current !== generated) {
      throw new Error(
        "OpenAPI desatualizado. Execute pnpm contracts:generate.",
      );
    }
    console.log("Contrato OpenAPI conferido.");
    return;
  }

  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, generated, "utf8");
  console.log("Contrato gerado em docs/api/openapi.json.");
}

void run(process.argv.slice(2)).catch((error: unknown) => {
  console.error(
    error instanceof Error ? error.message : "Falha ao gerar OpenAPI.",
  );
  process.exitCode = 1;
});
