import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const profileRole = pgEnum("profile_role", [
  "viewer",
  "content_editor",
  "admin",
]);

export const lessonStatus = pgEnum("lesson_status", ["draft", "published"]);

export const userProfiles = pgTable("user_profiles", {
  id: uuid("id").defaultRandom().primaryKey(),
  subjectOidc: varchar("subject_oidc", { length: 255 }).notNull().unique(),
  displayName: varchar("display_name", { length: 120 }),
  locale: varchar("locale", { length: 35 }).default("pt-BR").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
});

export const roleAssignments = pgTable(
  "role_assignments",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => userProfiles.id),
    role: profileRole("role").notNull(),
    assignedAt: timestamp("assigned_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.role] })],
);

export const lessons = pgTable(
  "lessons",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: varchar("slug", { length: 160 }).notNull().unique(),
    title: varchar("title", { length: 200 }).notNull(),
    status: lessonStatus("status").default("draft").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    check(
      "lessons_slug_format",
      sql`${table.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`,
    ),
  ],
);

export const lessonRevisions = pgTable(
  "lesson_revisions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => lessons.id),
    version: integer("version").notNull(),
    content: text("content").notNull(),
    publishedAt: timestamp("published_at", { withTimezone: true }),
  },
  (table) => [
    unique("lesson_revisions_lesson_version_unique").on(
      table.lessonId,
      table.version,
    ),
    check("lesson_revisions_positive_version", sql`${table.version} > 0`),
  ],
);

export const exercises = pgTable(
  "exercises",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    lessonRevisionId: uuid("lesson_revision_id")
      .notNull()
      .references(() => lessonRevisions.id),
    prompt: text("prompt").notNull(),
    options: text("options").array().notNull(),
    correctOption: integer("correct_option").notNull(),
  },
  (table) => [
    index("exercises_lesson_revision_idx").on(table.lessonRevisionId),
    check(
      "exercises_options_and_correct_index",
      sql`array_ndims(${table.options}) = 1
        AND array_lower(${table.options}, 1) = 1
        AND cardinality(${table.options}) >= 2
        AND array_position(${table.options}, NULL) IS NULL
        AND ${table.correctOption} >= 0
        AND ${table.correctOption} < cardinality(${table.options})`,
    ),
  ],
);

export const exerciseResponses = pgTable(
  "exercise_responses",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => userProfiles.id),
    exerciseId: uuid("exercise_id")
      .notNull()
      .references(() => exercises.id),
    selectedOption: integer("selected_option").notNull(),
    isCorrect: boolean("is_correct").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    unique("exercise_responses_user_exercise_unique").on(
      table.userId,
      table.exerciseId,
    ),
    check(
      "exercise_responses_nonnegative_option",
      sql`${table.selectedOption} >= 0`,
    ),
  ],
);
