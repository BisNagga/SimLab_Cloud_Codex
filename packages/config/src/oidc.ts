import { URL } from "node:url";
import { z } from "zod";

export interface OidcConfig {
  issuer: string;
  audience: string;
  jwksUrl: string;
  allowInsecureLoopback?: boolean;
}

const nonEmptyConfigValue = z
  .string()
  .min(1)
  .refine((value) => value.trim() === value);
const oidcFields = z.object({
  issuer: nonEmptyConfigValue,
  audience: nonEmptyConfigValue,
  jwksUrl: nonEmptyConfigValue,
});
const oidcSchema = oidcFields.extend({
  allowInsecureLoopback: z.boolean().optional(),
});

function readTrustedUrl(value: string, allowInsecureLoopback: boolean): URL {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("Use URLs absolutas na configuração OIDC.");
  }

  const isLoopback = ["127.0.0.1", "[::1]", "localhost"].includes(url.hostname);
  const useTestHttp =
    allowInsecureLoopback && isLoopback && url.protocol === "http:";
  if (
    (url.protocol !== "https:" && !useTestHttp) ||
    url.username ||
    url.password ||
    url.hash
  ) {
    throw new Error(
      "Use URLs HTTPS sem credenciais ou fragmentos na configuração OIDC.",
    );
  }

  return url;
}

export function validateOidcConfig(config: OidcConfig): URL {
  const parsed = oidcSchema.safeParse(config);
  if (!parsed.success) {
    throw new Error("Configure issuer, audiência e URL do JWKS em conjunto.");
  }

  const allowInsecureLoopback = parsed.data.allowInsecureLoopback === true;
  const issuer = readTrustedUrl(parsed.data.issuer, allowInsecureLoopback);
  if (issuer.search) {
    throw new Error("Informe um issuer OIDC sem parâmetros de URL.");
  }

  return readTrustedUrl(parsed.data.jwksUrl, allowInsecureLoopback);
}

export function readOidcConfig(
  env: NodeJS.ProcessEnv = process.env,
): OidcConfig | undefined {
  const issuer = env.SIMLAB_OIDC_ISSUER?.trim();
  const audience = env.SIMLAB_OIDC_AUDIENCE?.trim();
  const jwksUrl = env.SIMLAB_OIDC_JWKS_URL?.trim();
  if (!issuer && !audience && !jwksUrl) {
    return undefined;
  }

  const fields = oidcFields.safeParse({ issuer, audience, jwksUrl });
  if (!fields.success) {
    throw new Error("Configure issuer, audiência e URL do JWKS em conjunto.");
  }

  validateOidcConfig(fields.data);
  return fields.data;
}
