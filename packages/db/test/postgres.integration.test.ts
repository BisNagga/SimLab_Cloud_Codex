import { randomUUID } from "node:crypto";
import { URL } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  createDatabase,
  fixtureIds,
  fixtureSubjects,
  migrateDatabase,
  readLocalDatabaseConfig,
  seedDatabase,
} from "../src/index.js";

const tables = [
  "exercise_responses",
  "exercises",
  "lesson_revisions",
  "lessons",
  "role_assignments",
  "user_profiles",
] as const;

type Database = ReturnType<typeof createDatabase>;
type Pool = Database["pool"];

async function publicTables(pool: Pool) {
  const result = await pool.query<{ table_name: string }>(`
    SELECT table_name FROM information_schema.tables
    WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
    ORDER BY table_name
  `);
  return result.rows.map(({ table_name }) => table_name);
}

async function migrationHistory(pool: Pool) {
  const result = await pool.query<{ id: number; hash: string }>(
    "SELECT id, hash FROM drizzle.__drizzle_migrations ORDER BY id",
  );
  return result.rows;
}

async function fixtureSnapshot(pool: Pool) {
  const data = await Promise.all(
    tables.map(async (table) => {
      const result = await pool.query<Record<string, unknown>>(
        `SELECT * FROM ${table} ORDER BY 1, 2`,
      );
      return [table, result.rows] as const;
    }),
  );
  return Object.fromEntries(data);
}

describe("Core C01 em PostgreSQL 17", () => {
  const databaseName = `simlab_test_${randomUUID().replaceAll("-", "")}`;
  let maintenance: Pool | undefined;
  let databaseCreated = false;
  let primary: Database;
  let secondary: Database;
  let tablesBeforeMigration: Awaited<ReturnType<typeof publicTables>>;
  let appliedMigrations: Awaited<ReturnType<typeof migrationHistory>>;
  let seededFixtures: Awaited<ReturnType<typeof fixtureSnapshot>>;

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

    // O identificador tem apenas um prefixo fixo e dígitos hexadecimais do UUID.
    await maintenance.query(
      `CREATE DATABASE "${databaseName}" TEMPLATE template0`,
    );
    databaseCreated = true;

    const isolatedUrl = new URL(config.connectionString);
    isolatedUrl.pathname = `/${databaseName}`;
    primary = createDatabase(isolatedUrl.href);
    secondary = createDatabase(isolatedUrl.href);

    tablesBeforeMigration = await publicTables(primary.pool);
    await Promise.all([
      migrateDatabase(primary.db),
      migrateDatabase(secondary.db),
    ]);
    appliedMigrations = await migrationHistory(secondary.pool);

    await Promise.all([seedDatabase(primary.db), seedDatabase(secondary.db)]);
    seededFixtures = await fixtureSnapshot(secondary.pool);
  }, 30_000);

  afterAll(async () => {
    try {
      await secondary?.pool.end();
      await primary?.pool.end();
      if (databaseCreated) {
        await maintenance?.query(`DROP DATABASE "${databaseName}"`);
      }
    } finally {
      await maintenance?.end();
    }
  }, 30_000);

  it("migra um banco vazio com dois pools e preserva o histórico em uma reexecução", async () => {
    expect(tablesBeforeMigration).toEqual([]);
    expect(await publicTables(secondary.pool)).toEqual(tables);
    expect(appliedMigrations.length).toBeGreaterThan(0);
    expect(new Set(appliedMigrations.map(({ hash }) => hash)).size).toBe(
      appliedMigrations.length,
    );

    await migrateDatabase(secondary.db);
    expect(await migrationHistory(primary.pool)).toEqual(appliedMigrations);
    const result = await secondary.pool.query<{ name: string }>(
      "SELECT current_database() AS name",
    );
    expect(result.rows).toEqual([{ name: databaseName }]);
  });

  it("semeia o catálogo e os perfis sintéticos sem duplicar ou alterar registros em dois pools", async () => {
    expect(seededFixtures).toMatchObject({
      user_profiles: [
        { id: fixtureIds.learner, subject_oidc: fixtureSubjects.learner },
        { id: fixtureIds.editor, subject_oidc: fixtureSubjects.editor },
      ],
      role_assignments: [
        { user_id: fixtureIds.learner, role: "viewer" },
        { user_id: fixtureIds.editor, role: "content_editor" },
      ],
      lessons: [{ id: fixtureIds.lesson, status: "published" }],
      lesson_revisions: [
        { id: fixtureIds.revision, lesson_id: fixtureIds.lesson, version: 1 },
      ],
      exercises: [
        {
          id: fixtureIds.exercise,
          lesson_revision_id: fixtureIds.revision,
          correct_option: 1,
        },
      ],
      exercise_responses: [
        {
          id: fixtureIds.response,
          user_id: fixtureIds.learner,
          exercise_id: fixtureIds.exercise,
          selected_option: 1,
          is_correct: true,
        },
      ],
    });
    await seedDatabase(secondary.db);

    expect(await fixtureSnapshot(primary.pool)).toEqual(seededFixtures);
  });

  it("impede duplicação de identidade e papéis sem titular", async () => {
    await expect(
      primary.pool.query(
        "INSERT INTO user_profiles (subject_oidc, display_name, locale) SELECT subject_oidc, display_name, locale FROM user_profiles WHERE id = $1",
        [fixtureIds.learner],
      ),
    ).rejects.toMatchObject({ code: "23505" });
    await expect(
      primary.pool.query(
        "INSERT INTO role_assignments (user_id, role) VALUES ($1, 'viewer')",
        [fixtureIds.learner],
      ),
    ).rejects.toMatchObject({ code: "23505" });
    await expect(
      primary.pool.query(
        "INSERT INTO role_assignments (user_id, role) VALUES ($1, 'viewer')",
        [randomUUID()],
      ),
    ).rejects.toMatchObject({ code: "23503" });
  });

  it("impede slugs e versões duplicados e valida a questão e seu vínculo", async () => {
    await expect(
      primary.pool.query(
        `INSERT INTO lessons (slug, title, status)
          SELECT slug, title, status FROM lessons WHERE id = $1`,
        [fixtureIds.lesson],
      ),
    ).rejects.toMatchObject({ code: "23505" });
    await expect(
      primary.pool.query(
        `INSERT INTO lesson_revisions (lesson_id, version, content, published_at)
          SELECT lesson_id, version, content, published_at FROM lesson_revisions WHERE id = $1`,
        [fixtureIds.revision],
      ),
    ).rejects.toMatchObject({ code: "23505" });
    await expect(
      primary.pool.query(
        `INSERT INTO lesson_revisions (lesson_id, version, content)
          VALUES ($1, 1, 'Revisão sintética')`,
        [randomUUID()],
      ),
    ).rejects.toMatchObject({ code: "23503" });

    const insertExercise = `
      INSERT INTO exercises (lesson_revision_id, prompt, options, correct_option)
      VALUES ($1, 'Questão sintética', $2, $3)
    `;
    await expect(
      primary.pool.query(insertExercise, [fixtureIds.revision, ["A", "B"], 2]),
    ).rejects.toMatchObject({ code: "23514" });
    await expect(
      primary.pool.query(insertExercise, [fixtureIds.revision, ["A"], 0]),
    ).rejects.toMatchObject({ code: "23514" });
    await expect(
      primary.pool.query(insertExercise, [randomUUID(), ["A", "B"], 1]),
    ).rejects.toMatchObject({ code: "23503" });
  });

  it("limita as respostas à primeira tentativa de cada titular por questão existente", async () => {
    const insertResponse = `
      INSERT INTO exercise_responses (user_id, exercise_id, selected_option, is_correct)
      VALUES ($1, $2, $3, false)
      RETURNING user_id
    `;

    await expect(
      primary.pool.query(insertResponse, [
        fixtureIds.learner,
        fixtureIds.exercise,
        0,
      ]),
    ).rejects.toMatchObject({ code: "23505" });
    await expect(
      primary.pool.query(insertResponse, [fixtureIds.editor, randomUUID(), 0]),
    ).rejects.toMatchObject({ code: "23503" });
    await expect(
      primary.pool.query(insertResponse, [
        randomUUID(),
        fixtureIds.exercise,
        0,
      ]),
    ).rejects.toMatchObject({ code: "23503" });
    await expect(
      primary.pool.query(insertResponse, [
        fixtureIds.editor,
        fixtureIds.exercise,
        -1,
      ]),
    ).rejects.toMatchObject({ code: "23514" });

    const client = await secondary.pool.connect();
    try {
      await client.query("BEGIN");
      const result = await client.query(insertResponse, [
        fixtureIds.editor,
        fixtureIds.exercise,
        0,
      ]);
      expect(result.rows).toEqual([{ user_id: fixtureIds.editor }]);
    } finally {
      await client.query("ROLLBACK").finally(() => client.release());
    }
  });
});
