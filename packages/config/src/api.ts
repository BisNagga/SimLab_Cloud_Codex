import { URL } from "node:url";
import { z } from "zod";
import { type OidcConfig, readOidcConfig } from "./oidc";

export interface ApiConfig {
  host: string;
  port: number;
  databaseUrl?: string | undefined;
  oidc?: OidcConfig | undefined;
}

const hostSchema = z.union([z.ipv4(), z.ipv6(), z.hostname()]);
const portSchema = z
  .string()
  .regex(/^\d+$/)
  .transform(Number)
  .pipe(z.int().min(1).max(65535));

const databaseUrlSchema = z.string().refine((value) => {
  try {
    const url = new URL(value);
    decodeURIComponent(url.username);
    decodeURIComponent(url.password);
    const databaseName = decodeURIComponent(url.pathname.slice(1));
    return (
      ["postgres:", "postgresql:"].includes(url.protocol) &&
      url.hostname !== "" &&
      databaseName.length > 0 &&
      !url.hash
    );
  } catch {
    return false;
  }
});

export function validateDatabaseUrl(databaseUrl: string): void {
  if (!databaseUrlSchema.safeParse(databaseUrl).success) {
    throw new Error(
      "SIMLAB_DATABASE_URL deve identificar um banco PostgreSQL por URL.",
    );
  }
}

export function readApiConfig(env: NodeJS.ProcessEnv = process.env): ApiConfig {
  const host = hostSchema.safeParse(env.API_HOST?.trim() || "127.0.0.1");
  if (!host.success) {
    throw new Error("API_HOST deve ser um hostname ou endereço IP.");
  }

  const port = portSchema.safeParse(env.API_PORT?.trim() ?? "3001");
  if (!port.success) {
    throw new Error("API_PORT deve ser um inteiro entre 1 e 65535.");
  }

  const databaseUrl = env.SIMLAB_DATABASE_URL?.trim() || undefined;
  if (databaseUrl !== undefined) {
    validateDatabaseUrl(databaseUrl);
  }

  return {
    host: host.data,
    port: port.data,
    databaseUrl,
    oidc: readOidcConfig(env),
  };
}
