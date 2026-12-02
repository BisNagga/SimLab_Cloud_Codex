import { describe, expect, it } from "vitest";
import { readOidcConfig, validateOidcConfig } from "../src/auth/oidc-config";

const config = {
  issuer: "https://identity.example.invalid",
  audience: "simlab-api",
  jwksUrl: "https://identity.example.invalid/jwks",
};

describe("Configuração local do OIDC", () => {
  it("permite iniciar apenas com as rotas de saúde quando o OIDC está ausente", () => {
    expect(readOidcConfig({})).toBeUndefined();
  });

  it("rejeita uma configuração parcial do emissor", () => {
    expect(() =>
      readOidcConfig({ SIMLAB_OIDC_ISSUER: config.issuer }),
    ).toThrow();
  });

  it.each([
    { ...config, issuer: "http://127.0.0.1:4100" },
    {
      ...config,
      jwksUrl: "http://identity.example.invalid/jwks",
      allowInsecureLoopback: true,
    },
    {
      ...config,
      jwksUrl: "https://fixture:example@identity.example.invalid/jwks",
    },
    { ...config, issuer: "https://identity.example.invalid?issuer=fixture" },
  ])("rejeita endereço OIDC fora das restrições", (candidate) => {
    expect(() => validateOidcConfig(candidate)).toThrow();
  });

  it("aceita a origem de loopback apenas quando habilitada pelo teste", () => {
    const issuer = "http://127.0.0.1:4100";
    const testConfig = {
      ...config,
      issuer,
      jwksUrl: `${issuer}/jwks`,
      allowInsecureLoopback: true,
    };
    expect(validateOidcConfig(testConfig).href).toBe(testConfig.jwksUrl);
  });
});
