import {
  Inject,
  Injectable,
  Logger,
  ServiceUnavailableException,
  type OnModuleDestroy,
} from "@nestjs/common";
import {
  LessonListSchema,
  LessonSchema,
  type Lesson,
  type LessonList,
  type LessonListQuery,
} from "@simlab/contracts";
import { createDatabase, lessonRevisions, lessons } from "@simlab/db";
import { and, asc, desc, eq, exists, lte, sql } from "drizzle-orm";

export const LESSONS_DATABASE_URL = Symbol("LESSONS_DATABASE_URL");

const lessonSummaryFields = {
  slug: lessons.slug,
  title: lessons.title,
};

const publishedRevision = and(
  eq(lessonRevisions.lessonId, lessons.id),
  lte(lessonRevisions.publishedAt, sql`CURRENT_TIMESTAMP`),
);

@Injectable()
export class LessonsService implements OnModuleDestroy {
  private readonly database: ReturnType<typeof createDatabase>;
  private readonly logger = new Logger(LessonsService.name);

  constructor(@Inject(LESSONS_DATABASE_URL) connectionString: string) {
    this.database = createDatabase(connectionString);
    this.database.pool.on("error", () => {
      this.logger.error("Conexão ociosa ao banco do catálogo interrompida.");
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.database.pool.end();
  }

  async list({ page, limit }: LessonListQuery): Promise<LessonList> {
    const { db } = this.database;
    const revision = db
      .select({ id: lessonRevisions.id })
      .from(lessonRevisions)
      .where(publishedRevision);
    const rows = await this.query(() =>
      db
        .select(lessonSummaryFields)
        .from(lessons)
        .where(and(eq(lessons.status, "published"), exists(revision)))
        .orderBy(asc(lessons.slug))
        .limit(limit + 1)
        .offset((page - 1) * limit),
    );

    return LessonListSchema.parse({
      items: rows.slice(0, limit),
      page,
      limit,
      hasMore: rows.length > limit,
    });
  }

  async findBySlug(slug: string): Promise<Lesson | undefined> {
    const [lesson] = await this.query(() =>
      this.database.db
        .select({
          ...lessonSummaryFields,
          version: lessonRevisions.version,
          content: lessonRevisions.content,
          publishedAt: lessonRevisions.publishedAt,
        })
        .from(lessons)
        .innerJoin(lessonRevisions, publishedRevision)
        .where(and(eq(lessons.slug, slug), eq(lessons.status, "published")))
        .orderBy(desc(lessonRevisions.version))
        .limit(1),
    );

    if (!lesson?.publishedAt) {
      return undefined;
    }

    return LessonSchema.parse({
      ...lesson,
      publishedAt: lesson.publishedAt.toISOString(),
    });
  }

  private async query<T>(operation: () => PromiseLike<T>): Promise<T> {
    try {
      return await operation();
    } catch {
      this.logger.error("Falha ao consultar o catálogo no PostgreSQL.");
      throw new ServiceUnavailableException(
        "Catálogo temporariamente indisponível.",
      );
    }
  }
}
