import type { OpenAPIObject } from "@nestjs/swagger";
import { beforeAll, describe, expect, it } from "vitest";
import {
  createOpenApiDocument,
  serializeOpenApi,
} from "../src/openapi/document";

describe("Contrato OpenAPI", () => {
  let document: OpenAPIObject;

  beforeAll(async () => {
    document = await createOpenApiDocument();
  });

  it("documenta os endpoints reais e exige bearer apenas para /me", () => {
    expect(Object.keys(document.paths).sort()).toEqual([
      "/api/v1/lessons",
      "/api/v1/lessons/{slug}",
      "/api/v1/me",
      "/health/live",
      "/health/ready",
    ]);
    expect(document.components?.securitySchemes).toEqual({
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    });
    expect(document.paths["/api/v1/me"]?.get?.security).toEqual([
      { bearerAuth: [] },
    ]);
    expect(document.paths["/api/v1/me"]?.patch).toMatchObject({
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ProfilePreferences" },
          },
        },
      },
    });
    expect(document.paths["/api/v1/lessons"]?.get?.security).toEqual([]);
  });

  it("vincula paginação, erros e identificadores aos schemas compartilhados", () => {
    expect(document.paths["/api/v1/lessons"]?.get?.parameters).toEqual([
      expect.objectContaining({
        name: "page",
        in: "query",
        required: false,
        schema: expect.objectContaining({ type: "string", default: "1" }),
      }),
      expect.objectContaining({
        name: "limit",
        in: "query",
        required: false,
        schema: expect.objectContaining({ type: "string", default: "20" }),
      }),
    ]);
    expect(document.paths["/api/v1/lessons/{slug}"]?.get?.parameters).toEqual([
      expect.objectContaining({ name: "slug", in: "path", required: true }),
    ]);
    expect(document.paths["/api/v1/me"]?.get?.responses["401"]).toMatchObject({
      content: {
        "application/json": {
          schema: { $ref: "#/components/schemas/ErrorResponse" },
        },
      },
      headers: {
        "X-Request-ID": { required: true, schema: { format: "uuid" } },
        "WWW-Authenticate": { schema: { enum: ["Bearer"] } },
      },
    });
    expect(document.components?.schemas?.ErrorResponse).toMatchObject({
      required: ["code", "message", "request_id"],
      additionalProperties: false,
    });
  });

  it("produz o mesmo JSON em introspecções independentes", async () => {
    expect(serializeOpenApi(await createOpenApiDocument())).toBe(
      serializeOpenApi(document),
    );
  });
});
