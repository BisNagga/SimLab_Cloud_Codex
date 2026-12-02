import type { URL } from "node:url";
import type { Identity } from "./identity";
import type { OidcConfig } from "./oidc-config";

export type VerifyToken = (token: string) => Promise<Identity | undefined>;

export const OIDC_VERIFIER = Symbol("OIDC_VERIFIER");

export async function createTokenVerifier(
  config: OidcConfig,
  jwksUrl: URL,
): Promise<VerifyToken> {
  const { createRemoteJWKSet, jwtVerify } = await import("jose");
  // O JOSE usa a URL fixa, mantém cache das chaves e recusa respostas de redirecionamento.
  const keys = createRemoteJWKSet(jwksUrl, { timeoutDuration: 3000 });
  const { issuer, audience } = config;

  return async (token) => {
    const { payload } = await jwtVerify(token, keys, {
      algorithms: ["RS256"],
      issuer,
      audience,
      typ: "at+jwt",
      requiredClaims: ["sub", "iat", "exp"],
    });

    if (payload.token_use !== undefined && payload.token_use !== "access") {
      return undefined;
    }

    const { sub, iat, exp, nbf } = payload;
    if (
      typeof sub !== "string" ||
      sub.length === 0 ||
      sub.length > 255 ||
      /[^!-~]/.test(sub) ||
      typeof iat !== "number" ||
      typeof exp !== "number" ||
      !Number.isFinite(iat) ||
      !Number.isFinite(exp) ||
      (nbf !== undefined && !Number.isFinite(nbf)) ||
      iat > Math.floor(Date.now() / 1000) ||
      exp <= iat
    ) {
      return undefined;
    }

    return { subject: sub };
  };
}
