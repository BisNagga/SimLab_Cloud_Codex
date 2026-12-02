import { readApiConfig } from "@simlab/config";
import { describe, expect, it } from "vitest";

describe("Configuração da API", () => {
  it("preserva os padrões locais para os probes", () => {
    expect(readApiConfig({})).toEqual({
      host: "127.0.0.1",
      port: 3001,
      databaseUrl: undefined,
      oidc: undefined,
    });
  });

  it("aceita rede e banco configurados sem exigir OIDC para o catálogo", () => {
    const databaseUrl =
      "postgresql://fixture:sample@127.0.0.1:5432/simlab_test";
    expect(
      readApiConfig({
        API_HOST: "::1",
        API_PORT: "4100",
        SIMLAB_DATABASE_URL: databaseUrl,
      }),
    ).toEqual({ host: "::1", port: 4100, databaseUrl, oidc: undefined });
  });

  it.each(["", "0", "65536", "30.5", "0x1000", "1e3"])(
    "rejeita porta inválida %j",
    (port) => {
      expect(() => readApiConfig({ API_PORT: port })).toThrow("API_PORT");
    },
  );

  it("rejeita hostname com protocolo e porta", () => {
    expect(() => readApiConfig({ API_HOST: "http://127.0.0.1:3001" })).toThrow(
      "API_HOST",
    );
  });

  it.each([
    "https://fixture:sample@127.0.0.1/simlab_test",
    "postgresql://fixture:sample@127.0.0.1/",
    "postgresql://fixture:broken%zz@127.0.0.1/simlab_test",
  ])("sinaliza URL inválida sem exibir a conexão", (databaseUrl) => {
    expect(() => readApiConfig({ SIMLAB_DATABASE_URL: databaseUrl })).toThrow(
      /^SIMLAB_DATABASE_URL deve identificar um banco PostgreSQL por URL\.$/,
    );
  });

  it("exige HTTPS para o JWKS configurado por variáveis", () => {
    expect(() =>
      readApiConfig({
        SIMLAB_OIDC_ISSUER: "https://identity.example.invalid",
        SIMLAB_OIDC_AUDIENCE: "simlab-api",
        SIMLAB_OIDC_JWKS_URL: "http://127.0.0.1:4100/jwks",
      }),
    ).toThrow(/HTTPS/);
  });
});
