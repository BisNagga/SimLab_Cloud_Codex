import {
  DocumentBuilder,
  SwaggerModule,
  type OpenAPIObject,
  type OperationObject,
  type ParameterObject,
  type ResponseObject,
  type SchemaObject,
} from "@nestjs/swagger";
import {
  ErrorResponseSchema,
  HealthSchema,
  LessonListQuerySchema,
  LessonListSchema,
  LessonSchema,
  LessonSlugSchema,
  ProfilePreferencesSchema,
  ProfileSchema,
} from "@simlab/contracts";
import { z } from "zod";
import { createApp } from "../app";

function openApiSchema(
  schema: z.ZodType,
  io: "input" | "output" = "output",
): SchemaObject {
  // O overload do Zod retorna tipos JSON Schema genéricos para todos os alvos.
  return z.toJSONSchema(schema, { target: "openapi-3.0", io }) as SchemaObject;
}

const schemas = {
  ErrorResponse: openApiSchema(ErrorResponseSchema),
  Health: openApiSchema(HealthSchema),
  Lesson: openApiSchema(LessonSchema),
  LessonList: openApiSchema(LessonListSchema),
  Profile: openApiSchema(ProfileSchema),
  ProfilePreferences: openApiSchema(ProfilePreferencesSchema, "input"),
};

type SchemaName = keyof typeof schemas;

const errorDescriptions = {
  400: "Entrada inválida.",
  401: "Autenticação necessária.",
  403: "Perfil indisponível ou acesso negado.",
  404: "Aula publicada não encontrada.",
  413: "Corpo da requisição excede o limite aceito.",
  500: "Erro interno.",
  503: "Serviço temporariamente indisponível.",
};

type ErrorStatus = keyof typeof errorDescriptions;

interface OperationDescription {
  operationId: string;
  summary: string;
  response: SchemaName;
  errors: readonly ErrorStatus[];
  bearer?: true;
  body?: SchemaName;
  parameters?: ParameterObject[];
}

function paginationParameters(): ParameterObject[] {
  const query = openApiSchema(LessonListQuerySchema, "input");
  if (!query.properties) {
    throw new Error("O contrato de paginação precisa declarar propriedades.");
  }

  return Object.entries(query.properties).map(([name, schema]) => ({
    name,
    in: "query",
    required: query.required?.includes(name) ?? false,
    schema,
  }));
}

const operations: Readonly<Record<string, OperationDescription>> = {
  "GET /health/live": {
    operationId: "getLiveness",
    summary: "Verifica a vitalidade da API",
    response: "Health",
    errors: [500],
  },
  "GET /health/ready": {
    operationId: "getReadiness",
    summary: "Verifica a prontidão da API",
    response: "Health",
    errors: [500],
  },
  "GET /api/v1/me": {
    operationId: "getProfile",
    summary: "Consulta o perfil e os papéis do titular autenticado",
    response: "Profile",
    bearer: true,
    errors: [401, 403, 500, 503],
  },
  "PATCH /api/v1/me": {
    operationId: "updateProfile",
    summary: "Atualiza as preferências do titular autenticado",
    response: "Profile",
    bearer: true,
    body: "ProfilePreferences",
    errors: [400, 401, 403, 413, 500, 503],
  },
  "GET /api/v1/lessons": {
    operationId: "listLessons",
    summary: "Lista aulas publicadas em ordem de slug",
    response: "LessonList",
    parameters: paginationParameters(),
    errors: [400, 500, 503],
  },
  "GET /api/v1/lessons/{slug}": {
    operationId: "getLesson",
    summary: "Consulta a revisão mais recente de uma aula publicada",
    response: "Lesson",
    parameters: [
      {
        name: "slug",
        in: "path",
        required: true,
        schema: openApiSchema(LessonSlugSchema, "input"),
      },
    ],
    errors: [400, 404, 500, 503],
  },
};

const bearerScheme = "bearerAuth";
const methods = [
  "delete",
  "get",
  "head",
  "options",
  "patch",
  "post",
  "put",
  "trace",
] as const;

function jsonContent(schema: SchemaName) {
  return {
    "application/json": { schema: { $ref: `#/components/schemas/${schema}` } },
  };
}

function documentedResponse(
  description: string,
  schema: SchemaName,
  isUnauthorized = false,
): ResponseObject {
  const headers: NonNullable<ResponseObject["headers"]> = {
    "X-Request-ID": {
      description: "Identificador gerado pelo servidor para esta requisição.",
      required: true,
      schema: openApiSchema(ErrorResponseSchema.shape.request_id),
    },
  };
  if (isUnauthorized) {
    headers["WWW-Authenticate"] = {
      schema: { type: "string", enum: ["Bearer"] },
    };
  }
  return { description, headers, content: jsonContent(schema) };
}

function describeOperation(
  discovered: OperationObject,
  description: OperationDescription,
): OperationObject {
  const operation: OperationObject = {
    ...discovered,
    operationId: description.operationId,
    summary: description.summary,
    parameters: description.parameters ?? [],
    security: description.bearer ? [{ [bearerScheme]: [] }] : [],
    responses: {
      200: documentedResponse("Resposta bem-sucedida.", description.response),
    },
  };
  for (const status of description.errors) {
    operation.responses[status] = documentedResponse(
      errorDescriptions[status],
      "ErrorResponse",
      status === 401,
    );
  }
  if (description.body) {
    operation.requestBody = {
      required: true,
      content: jsonContent(description.body),
    };
  }
  return operation;
}

function applyOperationDescriptions(document: OpenAPIObject): void {
  const remaining = new Set(Object.keys(operations));
  for (const [path, item] of Object.entries(document.paths)) {
    for (const method of methods) {
      const operation = item[method];
      if (!operation) continue;
      const key = `${method.toUpperCase()} ${path}`;
      const description = operations[key];
      if (!description)
        throw new Error(`Operação sem contrato OpenAPI: ${key}.`);
      item[method] = describeOperation(operation, description);
      remaining.delete(key);
    }
  }
  if (remaining.size > 0) {
    throw new Error(
      `Contratos sem rota Nest: ${[...remaining].sort().join(", ")}.`,
    );
  }
}

export async function createOpenApiDocument(): Promise<OpenAPIObject> {
  // As URLs só habilitam os módulos para introspecção. Nenhuma porta é aberta.
  const app = await createApp(
    { logger: false },
    {
      databaseUrl: "postgresql://127.0.0.1:1/simlab_test_openapi",
      oidc: {
        issuer: "https://openapi.example.invalid",
        audience: "simlab-api",
        jwksUrl: "http://127.0.0.1:1/jwks",
        allowInsecureLoopback: true,
      },
    },
  );
  try {
    const config = new DocumentBuilder()
      .setTitle("SimLab Cloud API")
      .setDescription(
        "API do laboratório educacional de probabilidade e estatística.",
      )
      .setVersion("1")
      .setOpenAPIVersion("3.0.4")
      .addBearerAuth(
        { type: "http", scheme: "bearer", bearerFormat: "JWT" },
        bearerScheme,
      )
      .build();
    const document = SwaggerModule.createDocument(app, config);
    applyOperationDescriptions(document);
    document.components = { ...document.components, schemas };
    return document;
  } finally {
    await app.close();
  }
}

export function serializeOpenApi(document: OpenAPIObject): string {
  return (
    JSON.stringify(
      document,
      (_key, value: unknown) => {
        if (!value || typeof value !== "object" || Array.isArray(value))
          return value;
        const record = value as Record<string, unknown>;
        return Object.fromEntries(
          Object.keys(record)
            .sort()
            .map((key) => [key, record[key]]),
        );
      },
      2,
    ) + "\n"
  );
}
