import { type DynamicModule, Module } from "@nestjs/common";
import { AuthModule, type OidcConfig } from "./auth";
import { HealthController } from "./health/health.controller";
import { LessonsModule } from "./lessons/lessons.module";
import { ProfilesModule } from "./profiles";

export interface AppConfig {
  databaseUrl?: string | undefined;
  oidc?: OidcConfig | undefined;
}

@Module({
  controllers: [HealthController],
})
export class AppModule {
  static configure(config: AppConfig): DynamicModule {
    const auth = AuthModule.configure(config.oidc);

    return {
      module: AppModule,
      imports: config.databaseUrl
        ? [
            ProfilesModule.configure(config.databaseUrl, auth),
            LessonsModule.configure(config.databaseUrl),
          ]
        : [auth],
    };
  }
}
