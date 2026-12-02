import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  ErrorResponseSchema,
  LessonListQuerySchema,
  ProfilePreferencesSchema,
  ProfileSchema,
} from "../src";

describe("Contratos HTTP", () => {
  it("normaliza as preferências sem admitir campos de titularidade", () => {
    expect(
      ProfilePreferencesSchema.parse({
        displayName: " Aprendiz ",
        locale: "en-us",
      }),
    ).toEqual({
      displayName: "Aprendiz",
      locale: "en-US",
    });
    expect(ProfilePreferencesSchema.parse({ displayName: null })).toEqual({
      displayName: null,
    });
    expect(
      ProfilePreferencesSchema.safeParse({ displayName: "𐐀".repeat(120) })
        .success,
    ).toBe(true);
    expect(
      ProfilePreferencesSchema.safeParse({ displayName: "𐐀".repeat(121) })
        .success,
    ).toBe(false);
    expect(
      ProfilePreferencesSchema.safeParse({ displayName: "A\0B" }).success,
    ).toBe(false);
    expect(
      ProfilePreferencesSchema.safeParse({ locale: "pt_br" }).success,
    ).toBe(false);
    expect(
      ProfilePreferencesSchema.safeParse({
        displayName: "Aprendiz",
        roles: ["admin"],
      }).success,
    ).toBe(false);
    expect(ProfilePreferencesSchema.safeParse({}).success).toBe(false);
  });

  it("mantém query decimal reproduzível em OpenAPI com defaults declarados", () => {
    expect(LessonListQuerySchema.parse({})).toEqual({ page: 1, limit: 20 });
    expect(LessonListQuerySchema.parse({ page: "10000", limit: "50" })).toEqual(
      { page: 10_000, limit: 50 },
    );
    expect(
      LessonListQuerySchema.safeParse({ page: "10001", limit: "50" }).success,
    ).toBe(false);
    expect(
      LessonListQuerySchema.safeParse({ page: "1", limit: "51" }).success,
    ).toBe(false);

    const description = z.toJSONSchema(LessonListQuerySchema, {
      target: "openapi-3.0",
      io: "input",
    });
    expect(description).toMatchObject({
      type: "object",
      additionalProperties: false,
      properties: {
        page: { type: "string", default: "1" },
        limit: { type: "string", default: "20" },
      },
    });
  });

  it("mantém respostas do perfil e do erro com campos explícitos", () => {
    const sample = {
      id: "22340000-0000-4000-8000-000000000001",
      displayName: null,
      locale: "pt-BR",
      roles: ["viewer"],
    };
    expect(ProfileSchema.parse(sample)).toEqual(sample);
    expect(
      ProfileSchema.safeParse({ ...sample, subjectOidc: "sintetico" }).success,
    ).toBe(false);
    expect(
      ErrorResponseSchema.safeParse({
        code: "NOT_FOUND",
        message: "Aula indisponível.",
        request_id: sample.id,
      }).success,
    ).toBe(true);
    expect(
      ErrorResponseSchema.safeParse({
        code: "NOT_FOUND",
        message: "Aula indisponível.",
        request_id: "nao-e-uuid",
      }).success,
    ).toBe(false);
  });
});
