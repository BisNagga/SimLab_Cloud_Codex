import "reflect-metadata";
import type { NestApplicationOptions } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { validateDatabaseUrl } from "@simlab/config";
import { type AppConfig, AppModule } from "./app.module";
import { HttpErrorFilter } from "./http/http-error.filter";
import { requestIdMiddleware } from "./http/request-id";

export async function createApp(
  options?: NestApplicationOptions,
  config: AppConfig = {},
): Promise<NestExpressApplication> {
  if (config.databaseUrl !== undefined) {
    validateDatabaseUrl(config.databaseUrl);
  }

  const app = await NestFactory.create<NestExpressApplication>(
    AppModule.configure(config),
    {
      ...options,
      abortOnError: false,
    },
  );

  app.disable("x-powered-by");
  app.use(requestIdMiddleware);
  app.useGlobalFilters(new HttpErrorFilter(app.getHttpAdapter()));

  return app;
}
