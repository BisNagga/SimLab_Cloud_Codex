import "reflect-metadata";
import type { NestApplicationOptions } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { type AppConfig, AppModule } from "./app.module";

export async function createApp(
  options?: NestApplicationOptions,
  config: AppConfig = {},
): Promise<NestExpressApplication> {
  const app = await NestFactory.create<NestExpressApplication>(
    AppModule.configure(config),
    {
      ...options,
      abortOnError: false,
    },
  );

  app.disable("x-powered-by");

  return app;
}
