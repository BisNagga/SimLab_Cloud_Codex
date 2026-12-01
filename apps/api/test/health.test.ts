import type { NestExpressApplication } from "@nestjs/platform-express";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app";

describe("Saúde da API", () => {
  let app: NestExpressApplication | undefined;
  let origin: string;

  beforeAll(async () => {
    app = await createApp({ logger: false });
    await app.listen(0, "127.0.0.1");
    origin = await app.getUrl();
  });

  afterAll(async () => {
    await app?.close();
  });

  it.each(["/health/live", "/health/ready"])(
    "responde em GET %s",
    async (path) => {
      const response = await fetch(new URL(path, origin));

      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toMatch(
        /^application\/json\b/i,
      );
      expect(response.headers.get("cache-control")).toBe("no-store");
      expect(response.headers.has("x-powered-by")).toBe(false);
      expect(await response.json()).toEqual({ status: "ok" });
    },
  );
});
