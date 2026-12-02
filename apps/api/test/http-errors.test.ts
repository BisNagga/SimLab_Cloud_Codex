import type { NestExpressApplication } from "@nestjs/platform-express";
import { ErrorResponseSchema } from "@simlab/contracts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app";

const suppliedId = "fb0f41fc-c6fc-4ac4-97b3-25ee01bcb534";

describe("Identificador e respostas de erro da API", () => {
  let app: NestExpressApplication | undefined;
  let origin: string;

  beforeAll(async () => {
    app = await createApp(
      { logger: false },
      { databaseUrl: "postgresql://127.0.0.1:1/simlab_test" },
    );
    app.use("/falha-sintetica", () => {
      throw new Error("detalhe-interno-sintetico");
    });
    await app.listen(0, "127.0.0.1");
    origin = await app.getUrl();
  });

  afterAll(async () => {
    await app?.close();
  });

  async function expectError(
    response: Response,
    status: number,
    code: string,
  ): Promise<void> {
    expect(response.status).toBe(status);
    expect(response.headers.get("cache-control")).toBe("no-store");
    const body = ErrorResponseSchema.parse(await response.json());
    expect(body).toEqual({
      code,
      message: expect.any(String),
      request_id: expect.any(String),
    });
    expect(body.request_id).toBe(response.headers.get("x-request-id"));
    expect(body.request_id).not.toBe(suppliedId);
  }

  it("gera identificadores diferentes também para respostas bem-sucedidas", async () => {
    const responses = await Promise.all(
      ["/health/live", "/health/ready"].map((path) =>
        fetch(origin + path, { headers: { "X-Request-ID": suppliedId } }),
      ),
    );
    const ids = responses.map((response) => {
      expect(response.status).toBe(200);
      const id = response.headers.get("x-request-id");
      expect(id).toMatch(
        /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/,
      );
      expect(id).not.toBe(suppliedId);
      return id;
    });
    expect(new Set(ids).size).toBe(2);
  });

  it("omite o caminho da resposta de rota ausente", async () => {
    const response = await fetch(origin + "/rota-sintetica-ausente", {
      headers: { "X-Request-ID": suppliedId },
    });
    const copy = response.clone();
    await expectError(response, 404, "NOT_FOUND");
    expect(await copy.text()).not.toContain("rota-sintetica-ausente");
  });

  it("preserva a rejeição de JSON inválido sem expor dados do corpo", async () => {
    const response = await fetch(origin + "/api/v1/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: '{"conteudo-sintetico":}',
    });
    const copy = response.clone();
    await expectError(response, 400, "BAD_REQUEST");
    expect(await copy.text()).not.toContain("conteudo-sintetico");
  });

  it("preserva a rejeição nativa por tamanho do JSON", async () => {
    const response = await fetch(origin + "/api/v1/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ synthetic: "a".repeat(128 * 1024) }),
    });
    await expectError(response, 413, "PAYLOAD_TOO_LARGE");
  });

  it("mantém o desafio Bearer em erros de autenticação", async () => {
    const response = await fetch(origin + "/api/v1/me");
    await expectError(response, 401, "UNAUTHORIZED");
    expect(response.headers.get("www-authenticate")).toBe("Bearer");
  });

  it("oculta o detalhe de erros internos", async () => {
    const response = await fetch(origin + "/falha-sintetica");
    const copy = response.clone();
    await expectError(response, 500, "INTERNAL_SERVER_ERROR");
    expect(await copy.text()).not.toContain("detalhe-interno-sintetico");
  });
});
