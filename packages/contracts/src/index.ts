import { z } from "zod";

export const ErrorResponseSchema = z.strictObject({
  code: z.string().min(1),
  message: z.string().min(1),
  request_id: z.uuidv4(),
});
export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;

export const HealthSchema = z.strictObject({ status: z.literal("ok") });
export type Health = z.infer<typeof HealthSchema>;

const roleSchema = z.enum(["viewer", "content_editor", "admin"]);
const displayNameSchema = z
  .string()
  .min(1)
  .refine(
    (value) =>
      Array.from(value).length <= 120 && !/[\p{Cc}\p{Cs}]/u.test(value),
  )
  .meta({ maxLength: 120 });
const localeSchema = z.string().min(1).max(35);

export const ProfileSchema = z.strictObject({
  id: z.uuid(),
  displayName: displayNameSchema.nullable(),
  locale: localeSchema,
  roles: z.array(roleSchema),
});
export type Profile = z.infer<typeof ProfileSchema>;
export type ProfileRole = z.infer<typeof roleSchema>;

function canonicalLocale(locale: string): string {
  try {
    return Intl.getCanonicalLocales(locale)[0] ?? "";
  } catch {
    return "";
  }
}

export const ProfilePreferencesSchema = z
  .strictObject({
    displayName: z
      .string()
      .trim()
      .pipe(displayNameSchema)
      .nullable()
      .optional(),
    locale: localeSchema
      .overwrite(canonicalLocale)
      .pipe(localeSchema)
      .optional(),
  })
  .refine(
    ({ displayName, locale }) =>
      displayName !== undefined || locale !== undefined,
  )
  .meta({ minProperties: 1 });
export type ProfilePreferences = z.infer<typeof ProfilePreferencesSchema>;

export const LessonSlugSchema = z
  .string()
  .max(160)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
export type LessonSlug = z.infer<typeof LessonSlugSchema>;

export const LessonSummarySchema = z.strictObject({
  slug: LessonSlugSchema,
  title: z.string().min(1).max(200),
});
export type LessonSummary = z.infer<typeof LessonSummarySchema>;

export const LessonSchema = z.strictObject({
  ...LessonSummarySchema.shape,
  version: z.int().positive(),
  content: z.string().min(1),
  publishedAt: z.iso.datetime(),
});
export type Lesson = z.infer<typeof LessonSchema>;

const pageSchema = z.int().min(1).max(10_000);
const limitSchema = z.int().min(1).max(50);

export const LessonListQuerySchema = z.strictObject({
  page: z
    .string()
    .regex(/^(?:[1-9][0-9]{0,3}|10000)$/)
    .describe("Página decimal de 1 a 10000.")
    .transform(Number)
    .pipe(pageSchema)
    .prefault("1"),
  limit: z
    .string()
    .regex(/^(?:[1-9]|[1-4][0-9]|50)$/)
    .describe("Quantidade por página de 1 a 50.")
    .transform(Number)
    .pipe(limitSchema)
    .prefault("20"),
});
export type LessonListQuery = z.infer<typeof LessonListQuerySchema>;

export const LessonListSchema = z.strictObject({
  items: z.array(LessonSummarySchema).max(50),
  page: pageSchema,
  limit: limitSchema,
  hasMore: z.boolean(),
});
export type LessonList = z.infer<typeof LessonListSchema>;
