import type { IncomingMessage, ServerResponse } from "node:http";
import {
  Module,
  type DynamicModule,
  type MiddlewareConsumer,
  type NestModule,
} from "@nestjs/common";
import { ProfilesController } from "./profiles.controller";
import { PROFILES_DATABASE_URL, ProfilesService } from "./profiles.service";
import { RolesGuard } from "./roles.guard";

@Module({
  controllers: [ProfilesController],
  providers: [ProfilesService, RolesGuard],
  exports: [ProfilesService, RolesGuard],
})
export class ProfilesModule implements NestModule {
  static configure(
    connectionString: string,
    auth: DynamicModule,
  ): DynamicModule {
    return {
      module: ProfilesModule,
      imports: [auth],
      providers: [
        { provide: PROFILES_DATABASE_URL, useValue: connectionString },
      ],
      exports: [auth.module],
    };
  }

  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(
        (
          _request: IncomingMessage,
          response: ServerResponse,
          next: () => void,
        ) => {
          response.setHeader("Cache-Control", "no-store");
          next();
        },
      )
      .forRoutes(ProfilesController);
  }
}
