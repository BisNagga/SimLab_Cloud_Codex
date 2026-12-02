import { Module, type DynamicModule } from "@nestjs/common";
import { LessonsController } from "./lessons.controller";
import { LESSONS_DATABASE_URL, LessonsService } from "./lessons.service";

@Module({
  controllers: [LessonsController],
  providers: [LessonsService],
})
export class LessonsModule {
  static configure(connectionString: string): DynamicModule {
    return {
      module: LessonsModule,
      providers: [
        { provide: LESSONS_DATABASE_URL, useValue: connectionString },
      ],
    };
  }
}
