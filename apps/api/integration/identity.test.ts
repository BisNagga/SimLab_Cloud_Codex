import "reflect-metadata";
import { randomUUID } from "node:crypto";
import { createServer, type Server } from "node:http";
import { URL } from "node:url";
import { Controller, Get, Module, type INestApplication } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import {
  createDatabase,
  migrateDatabase,
  readLocalDatabaseConfig,
} from "@simlab/db";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import { AuthModule } from "../src/auth";
import { ProfilesModule, RequireRoles } from "../src/profiles";

const jose = import("jose");
const issuer = "https://simlab-oidc-test.example.invalid";
const audience = "simlab-test-api";
const keyId = "simlab-test-rsa";
const mePath = "/api/v1/me";
const rolePath = "/integration/roles/admin";

type Database = ReturnType<typeof createDatabase>;
type SigningKey = Awaited<
  ReturnType<Awaited<typeof jose>["generateKeyPair"]>
>["privateKey"];

@Controller("integration/roles")
class RolesProbeController {
  @Get("admin")
  @RequireRoles("admin")
  getAdmin() {
    return { status: "ok" };
  }
}

@Module({})
class RolesProbeModule {}

async function listenJwks(server: Server): Promise<number> {
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      server.off("error", reject);
      resolve();
    });
  });
  const address = server.address();
  if (!address || typeof address === "string") {
    throw new Error("O JWKS de teste exige uma porta TCP local.");
  }
  return address.port;
}

async function closeJwks(server?: Server): Promise<void> {
  if (!server?.listening) return;
  await new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
}

describe("Core C02 com OIDC e PostgreSQL", () => {
  const databaseName = `simlab_test_${randomUUID().replaceAll("-", "")}`;
  let databaseCreated = false;
  let maintenance: Database["pool"] | undefined;
  let database: Database;
  let jwks: Server | undefined;
  let app: INestApplication | undefined;
  let rolesApp: INestApplication | undefined;
  let apiOrigin: string;
  let rolesOrigin: string;
  let trustedKey: SigningKey;
  let untrustedKey: SigningKey;
  let appConfiguration: {
    oidc: NonNullable<Parameters<typeof AuthModule.configure>[0]>;
    databaseUrl: string;
  };
  let redirectedKeyRequests = 0;

  async function issueToken(
    subject: string,
    options: {
      issuer?: string;
      audience?: string;
      expired?: boolean;
      claims?: Record<string, unknown>;
      key?: SigningKey;
      type?: string;
    } = {},
  ) {
    const { SignJWT } = await jose;
    const now = Math.floor(Date.now() / 1000);
    return new SignJWT(options.claims)
      .setProtectedHeader({
        alg: "RS256",
        typ: options.type ?? "at+jwt",
        kid: keyId,
      })
      .setIssuer(options.issuer ?? issuer)
      .setAudience(options.audience ?? audience)
      .setSubject(subject)
      .setIssuedAt(options.expired ? now - 180 : now)
      .setExpirationTime(options.expired ? now - 120 : now + 300)
      .sign(options.key ?? trustedKey);
  }

  function getMe(token?: string) {
    const result = request(apiOrigin).get(mePath);
    return token ? result.set("Authorization", `Bearer ${token}`) : result;
  }

  function patchMe(token: string, body: Record<string, unknown>) {
    return request(apiOrigin)
      .patch(mePath)
      .set("Authorization", `Bearer ${token}`)
      .send(body);
  }

  function getAdmin(token: string) {
    return request(rolesOrigin)
      .get(rolePath)
      .set("Authorization", `Bearer ${token}`);
  }

  beforeAll(async () => {
    const config = readLocalDatabaseConfig();
    if (config.environment !== "test") {
      throw new Error("Os testes de integração exigem SIMLAB_DB_ENV=test.");
    }
    maintenance = createDatabase(config.connectionString).pool;
    const server = await maintenance.query<{ version: number }>(
      "SELECT current_setting('server_version_num')::int AS version",
    );
    expect(Math.trunc((server.rows[0]?.version ?? 0) / 10000)).toBe(17);

    // O nome é composto somente de um prefixo conhecido e hexadecimal gerado.
    await maintenance.query(
      `CREATE DATABASE "${databaseName}" TEMPLATE template0`,
    );
    databaseCreated = true;
    const isolatedUrl = new URL(config.connectionString);
    isolatedUrl.pathname = `/${databaseName}`;
    const databaseUrl = isolatedUrl.href;
    database = createDatabase(databaseUrl);
    await migrateDatabase(database.db);

    const { generateKeyPair, exportJWK } = await jose;
    const keys = await generateKeyPair("RS256");
    trustedKey = keys.privateKey;
    untrustedKey = (await generateKeyPair("RS256")).privateKey;
    const publicKey = await exportJWK(keys.publicKey);
    const keySet = JSON.stringify({
      keys: [{ ...publicKey, alg: "RS256", use: "sig", kid: keyId }],
    });
    jwks = createServer((incoming, response) => {
      if (incoming.method !== "GET") {
        response.writeHead(404).end();
        return;
      }
      if (incoming.url === "/redirect") {
        response.writeHead(302, { Location: "/redirected-jwks" }).end();
        return;
      }
      if (incoming.url === "/redirected-jwks") {
        redirectedKeyRequests += 1;
      } else if (incoming.url !== "/jwks") {
        response.writeHead(404).end();
        return;
      }
      response.writeHead(200, { "Content-Type": "application/json" });
      response.end(keySet);
    });
    const jwksPort = await listenJwks(jwks);
    const oidc = {
      issuer,
      audience,
      jwksUrl: `http://127.0.0.1:${jwksPort}/jwks`,
      allowInsecureLoopback: true,
    };

    appConfiguration = { oidc, databaseUrl };
    app = await createApp({ logger: false }, appConfiguration);
    await app.listen(0, "127.0.0.1");
    apiOrigin = await app.getUrl();

    const auth = AuthModule.configure(oidc);
    rolesApp = await NestFactory.create(
      {
        module: RolesProbeModule,
        imports: [ProfilesModule.configure(databaseUrl, auth)],
        controllers: [RolesProbeController],
      },
      { logger: false, abortOnError: false },
    );
    await rolesApp.listen(0, "127.0.0.1");
    rolesOrigin = await rolesApp.getUrl();
  }, 30_000);

  afterAll(async () => {
    const closed = await Promise.allSettled([
      app?.close(),
      rolesApp?.close(),
      database?.pool.end(),
      closeJwks(jwks),
    ]);
    try {
      if (databaseCreated) {
        await maintenance?.query(`DROP DATABASE "${databaseName}"`);
      }
    } finally {
      await maintenance?.end();
    }
    const failures = closed.filter((result) => result.status === "rejected");
    if (failures.length > 0) {
      throw new AggregateError(failures.map(({ reason }) => reason));
    }
  }, 30_000);

  it("rejeita requisição sem token ou com token malformado", async () => {
    await getMe().expect(401).expect("WWW-Authenticate", "Bearer");
    await getMe("token-invalido")
      .expect(401)
      .expect("WWW-Authenticate", "Bearer");
  });

  it.each([
    ["emissor incompatível", { issuer: "https://outro.example.invalid" }],
    ["audiência incompatível", { audience: "outra-api" }],
    ["prazo expirado", { expired: true }],
    ["tipo JWT genérico", { type: "JWT" }],
    ["finalidade de token de identidade", { claims: { token_use: "id" } }],
  ] as const)("rejeita token com %s", async (_case, options) => {
    const subject = "simlab-invalid-claims";
    await getMe(await issueToken(subject, options)).expect(401);
    const rejected = await database.pool.query(
      "SELECT id FROM user_profiles WHERE subject_oidc = $1",
      [subject],
    );
    expect(rejected.rows).toEqual([]);
  });

  it("rejeita token assinado com uma chave fora do JWKS", async () => {
    const token = await issueToken("simlab-invalid-signature", {
      key: untrustedKey,
    });
    await getMe(token).expect(401);
  });

  it("rejeita o redirecionamento do JWKS sem buscar a chave no destino", async () => {
    const redirectedApp = await createApp(
      { logger: false },
      {
        ...appConfiguration,
        oidc: {
          ...appConfiguration.oidc,
          jwksUrl: new URL("/redirect", appConfiguration.oidc.jwksUrl).href,
        },
      },
    );
    try {
      await redirectedApp.listen(0, "127.0.0.1");
      const token = await issueToken("simlab-redirected-jwks");
      await request(await redirectedApp.getUrl())
        .get(mePath)
        .set("Authorization", `Bearer ${token}`)
        .expect(401);
      expect(redirectedKeyRequests).toBe(0);
    } finally {
      await redirectedApp.close();
    }
  });

  it("lê e atualiza somente as preferências do titular autenticado", async () => {
    const firstToken = await issueToken("simlab-first-holder");
    const secondToken = await issueToken("simlab-second-holder");
    const first = await getMe(firstToken).expect(200);
    const second = await patchMe(secondToken, {
      displayName: "Segunda pessoa sintética",
      locale: "pt-BR",
    }).expect(200);

    expect(first.body).toEqual({
      displayName: null,
      id: expect.any(String),
      locale: "pt-BR",
      roles: ["viewer"],
    });
    expect(first.body.id).not.toBe(second.body.id);

    const updated = await patchMe(firstToken, {
      displayName: "Primeira pessoa sintética",
      locale: "en-US",
    }).expect(200);
    const expected = {
      ...first.body,
      displayName: "Primeira pessoa sintética",
      locale: "en-US",
    };
    expect(updated.body).toEqual(expected);

    await patchMe(firstToken, {
      id: second.body.id,
      displayName: "Tentativa sintética",
    }).expect(400);
    await patchMe(firstToken, { roles: ["admin"] }).expect(400);
    expect((await getMe(firstToken).expect(200)).body).toEqual(expected);
    expect((await getMe(secondToken).expect(200)).body).toEqual(second.body);
  });

  it("nega papel enviado no JWT e permite o mesmo titular com papel persistido", async () => {
    const subject = "simlab-rbac-holder";
    const token = await issueToken(subject, { claims: { roles: ["admin"] } });
    await request(rolesOrigin).get(rolePath).expect(401);
    await getAdmin(token).expect(403);
    const unregistered = await database.pool.query(
      "SELECT id FROM user_profiles WHERE subject_oidc = $1",
      [subject],
    );
    expect(unregistered.rows).toEqual([]);
    await getMe(token).expect(200);
    await getAdmin(token).expect(403);

    const assignment = await database.pool.query(
      `INSERT INTO role_assignments (user_id, role)
        SELECT id, 'admin' FROM user_profiles WHERE subject_oidc = $1`,
      [subject],
    );
    expect(assignment.rowCount).toBe(1);
    await getAdmin(token).expect(200, { status: "ok" });
  });

  it("bloqueia leitura e atualização de perfil excluído sem reativação", async () => {
    const subject = "simlab-deleted-holder";
    const token = await issueToken(subject);
    await getMe(token).expect(200);
    await database.pool.query(
      "UPDATE user_profiles SET deleted_at = now() WHERE subject_oidc = $1",
      [subject],
    );
    await getMe(token).expect(403);
    await patchMe(token, { displayName: "Tentativa sintética" }).expect(403);

    const stored = await database.pool.query(
      `SELECT deleted_at IS NOT NULL AS deleted, display_name
        FROM user_profiles WHERE subject_oidc = $1`,
      [subject],
    );
    expect(stored.rows).toEqual([{ deleted: true, display_name: null }]);
  });

  it("provisiona um único perfil em requisições concorrentes do mesmo titular", async () => {
    const subject = "simlab-concurrent-holder";
    const token = await issueToken(subject);
    const responses = await Promise.all([
      getMe(token).expect(200),
      getMe(token).expect(200),
      getMe(token).expect(200),
    ]);
    const profiles = await database.pool.query(
      "SELECT id FROM user_profiles WHERE subject_oidc = $1",
      [subject],
    );
    expect(profiles.rows).toHaveLength(1);
    for (const response of responses) {
      expect(response.body).toMatchObject(profiles.rows[0]);
    }
  });
});
