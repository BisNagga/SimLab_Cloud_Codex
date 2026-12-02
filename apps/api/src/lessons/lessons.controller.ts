import {
  BadRequestException,
  Controller,
  Get,
  Inject,
  NotFoundException,
  Param,
  Query,
} from "@nestjs/common";
import {
  LessonListQuerySchema,
  LessonSlugSchema,
  type Lesson,
  type LessonList,
} from "@simlab/contracts";
import { LessonsService } from "./lessons.service";

@Controller("api/v1/lessons")
export class LessonsController {
  constructor(
    @Inject(LessonsService) private readonly lessons: LessonsService,
  ) {}

  @Get()
  list(@Query() query: unknown): Promise<LessonList> {
    const pagination = LessonListQuerySchema.safeParse(query);
    if (!pagination.success) {
      throw new BadRequestException("Parâmetros de paginação inválidos.");
    }

    return this.lessons.list(pagination.data);
  }

  @Get(":slug")
  async detail(@Param("slug") slug: unknown): Promise<Lesson> {
    const identifier = LessonSlugSchema.safeParse(slug);
    if (!identifier.success) {
      throw new BadRequestException("Identificador de aula inválido.");
    }

    const lesson = await this.lessons.findBySlug(identifier.data);
    if (!lesson) {
      throw new NotFoundException("Aula indisponível.");
    }

    return lesson;
  }
}
