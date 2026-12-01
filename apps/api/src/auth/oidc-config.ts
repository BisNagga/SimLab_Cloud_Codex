import { URL } from "node:url";

export interface OidcConfig {
  issuer: string;
  audience: string;
  jwksUrl: string;
  allowInsecureLoopback?: boolean;
}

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
  const allowInsecureLoopback = config.allowInsecureLoopback === true;
  const issuer = readTrustedUrl(config.issuer, allowInsecureLoopback);
  if (issuer.search || !config.audience.trim()) {
    throw new Error(
      "Informe um issuer sem parâmetros e uma audiência OIDC válida.",
    );
  }

  return readTrustedUrl(config.jwksUrl, allowInsecureLoopback);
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

  if (!issuer || !audience || !jwksUrl) {
    throw new Error("Configure issuer, audiência e URL do JWKS em conjunto.");
  }

  return { issuer, audience, jwksUrl };
}
