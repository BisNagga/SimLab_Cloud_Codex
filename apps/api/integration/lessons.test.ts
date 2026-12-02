import { randomUUID } from "node:crypto";
import { URL } from "node:url";
import type { INestApplication } from "@nestjs/common";
import {
  ErrorResponseSchema,
  LessonListSchema,
  LessonSchema,
} from "@simlab/contracts";
import {
  createDatabase,
  exercises,
  lessonRevisions,
  lessons,
  migrateDatabase,
  readLocalDatabaseConfig,
} from "@simlab/db";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app";

type Database = ReturnType<typeof createDatabase>;

const catalog = "/api/v1/lessons";
const earlyPublication = new Date("2020-03-02T10:00:00.000Z");
const latestPublication = new Date("2020-05-03T12:00:00.000Z");
const futurePublication = new Date("2100-01-01T00:00:00.000Z");

async function insertSyntheticCatalog(database: Database) {
  const alpha = randomUUID();
  const zeta = randomUUID();
  const draft = randomUUID();
  const empty = randomUUID();
  const scheduled = randomUUID();
  const unpublished = randomUUID();
  const latestRevision = randomUUID();

  await database.db.transaction(async (tx) => {
    await tx.insert(lessons).values([
      { id: zeta, slug: "zeta", title: "Frequências", status: "published" },
      {
        id: draft,
        slug: "rascunho",
        title: "Ainda em rascunho",
        status: "draft",
      },
      { id: alpha, slug: "alpha", title: "Probabilidade", status: "published" },
      {
        id: empty,
        slug: "sem-revisao",
        title: "Sem revisão",
        status: "published",
      },
      {
        id: scheduled,
        slug: "agendada",
        title: "Aula futura",
        status: "published",
      },
      {
        id: unpublished,
        slug: "revisao-rascunho",
        title: "Revisão em rascunho",
        status: "published",
      },
    ]);
    await tx.insert(lessonRevisions).values([
      {
        lessonId: alpha,
        version: 1,
        content: "Revisão histórica.",
        publishedAt: earlyPublication,
      },
      {
        id: latestRevision,
        lessonId: alpha,
        version: 2,
        content: "Revisão sobre eventos equiprováveis.",
        publishedAt: latestPublication,
      },
      { lessonId: alpha, version: 3, content: "Rascunho de exercício novo." },
      {
        lessonId: alpha,
        version: 4,
        content: "Conteúdo agendado.",
        publishedAt: futurePublication,
      },
      {
        lessonId: zeta,
        version: 1,
        content: "Revisão sobre distribuições.",
        publishedAt: earlyPublication,
      },
      {
        lessonId: draft,
        version: 1,
        content: "Material revisto e retirado do catálogo.",
        publishedAt: earlyPublication,
      },
      {
        lessonId: scheduled,
        version: 1,
        content: "Material agendado.",
        publishedAt: futurePublication,
      },
      {
        lessonId: unpublished,
        version: 1,
        content: "Material sem revisão publicada.",
      },
    ]);
    await tx.insert(exercises).values({
      lessonRevisionId: latestRevision,
      prompt: "Qual é a probabilidade de sair cara numa moeda justa?",
      options: ["1/2", "1/3"],
      correctOption: 0,
    });
  });
}

describe("Core C03 com catálogo público e PostgreSQL", () => {
  const databaseName = `simlab_test_${randomUUID().replaceAll("-", "")}`;
  let databaseCreated = false;
  let maintenance: Database["pool"] | undefined;
  let database: Database | undefined;
  let app: INestApplication | undefined;
  let origin: string;

  beforeAll(async () => {
    const config = readLocalDatabaseConfig();
    if (config.environment !== "test") {
      throw new Error("Os testes de integração exigem SIMLAB_DB_ENV=test.");
    }

    maintenance = createDatabase(config.connectionString).pool;
    const server = await maintenance.query<{ version: number }>(
      "SELECT current_setting('server_version_num')::int AS version",
    );
    expect(Math.trunc((server.rows[0]?.version ?? 0) / 10_000)).toBe(17);

    // O nome do banco é composto somente de um prefixo fixo e hexadecimal gerado.
    await maintenance.query(
      `CREATE DATABASE "${databaseName}" TEMPLATE template0`,
    );
    databaseCreated = true;
    const isolatedUrl = new URL(config.connectionString);
    isolatedUrl.pathname = `/${databaseName}`;
    database = createDatabase(isolatedUrl.href);
    await migrateDatabase(database.db);
    await insertSyntheticCatalog(database);

    app = await createApp({ logger: false }, { databaseUrl: isolatedUrl.href });
    await app.listen(0, "127.0.0.1");
    origin = await app.getUrl();
  }, 30_000);

  afterAll(async () => {
    try {
      await app?.close();
      await database?.pool.end();
      if (databaseCreated) {
        await maintenance?.query(`DROP DATABASE "${databaseName}"`);
      }
    } finally {
      await maintenance?.end();
    }
  }, 30_000);

  it("lista somente aulas com revisão publicada e ordena por slug", async () => {
    const response = await request(origin).get(catalog).expect(200);
    expect(LessonListSchema.parse(response.body)).toEqual({
      items: [
        { slug: "alpha", title: "Probabilidade" },
        { slug: "zeta", title: "Frequências" },
      ],
      page: 1,
      limit: 20,
      hasMore: false,
    });
  });

  it("entrega páginas estáveis e indica se existe outra página", async () => {
    const first = await request(origin).get(`${catalog}?limit=1`).expect(200);
    expect(LessonListSchema.parse(first.body)).toEqual({
      items: [{ slug: "alpha", title: "Probabilidade" }],
      page: 1,
      limit: 1,
      hasMore: true,
    });
    const second = await request(origin)
      .get(`${catalog}?page=2&limit=1`)
      .expect(200);
    expect(LessonListSchema.parse(second.body)).toEqual({
      items: [{ slug: "zeta", title: "Frequências" }],
      page: 2,
      limit: 1,
      hasMore: false,
    });
    const empty = await request(origin)
      .get(`${catalog}?page=10000&limit=50`)
      .expect(200);
    expect(LessonListSchema.parse(empty.body)).toEqual({
      items: [],
      page: 10_000,
      limit: 50,
      hasMore: false,
    });
  });

  it("entrega a última revisão publicada, sem campos privados de exercícios", async () => {
    const response = await request(origin).get(`${catalog}/alpha`).expect(200);
    expect(LessonSchema.parse(response.body)).toEqual({
      slug: "alpha",
      title: "Probabilidade",
      version: 2,
      content: "Revisão sobre eventos equiprováveis.",
      publishedAt: latestPublication.toISOString(),
    });
  });

  it.each([
    "rascunho",
    "sem-revisao",
    "agendada",
    "revisao-rascunho",
    "inexistente",
  ])("retorna 404 padronizado para %s", async (slug) => {
    const response = await request(origin)
      .get(`${catalog}/${slug}`)
      .expect(404);
    expect(ErrorResponseSchema.safeParse(response.body).success).toBe(true);
  });

  it.each([
    "?page=0",
    "?page=10001",
    "?page=1.0",
    "?limit=51",
    "?limit=1&limit=2",
    "?unknown=1",
    "/ALPHA",
  ])("retorna 400 padronizado para entrada inválida %s", async (suffix) => {
    const response = await request(origin)
      .get(`${catalog}${suffix}`)
      .expect(400);
    expect(ErrorResponseSchema.safeParse(response.body).success).toBe(true);
  });
});
