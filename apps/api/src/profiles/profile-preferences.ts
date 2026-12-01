import { BadRequestException } from "@nestjs/common";

export interface ProfilePreferences {
  displayName?: string | null;
  locale?: string;
}

export function parseProfilePreferences(body: unknown): ProfilePreferences {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new BadRequestException(
      "Informe um objeto com preferências de perfil.",
    );
  }

  const preferences: ProfilePreferences = {};
  const entries: [string, unknown][] = Object.entries(body);
  if (entries.length === 0) {
    throw new BadRequestException(
      "Informe ao menos uma preferência de perfil.",
    );
  }

  for (const [field, value] of entries) {
    switch (field) {
      case "displayName":
        preferences.displayName = parseDisplayName(value);
        break;
      case "locale":
        preferences.locale = parseLocale(value);
        break;
      default:
        throw new BadRequestException("Campo de perfil não permitido.");
    }
  }

  return preferences;
}

function parseDisplayName(value: unknown): string | null {
  if (value === null) {
    return null;
  }
  if (typeof value !== "string") {
    throw new BadRequestException("O nome de exibição deve ser texto ou nulo.");
  }

  const name = value.trim();
  if (!name || Array.from(name).length > 120 || /[\p{Cc}\p{Cs}]/u.test(name)) {
    throw new BadRequestException("Nome de exibição inválido.");
  }
  return name;
}

function parseLocale(value: unknown): string {
  if (typeof value === "string" && value.length <= 35) {
    let locale: string | undefined;
    try {
      [locale] = Intl.getCanonicalLocales(value);
    } catch {
      throw new BadRequestException(
        "Idioma inválido. Use uma etiqueta BCP 47.",
      );
    }
    if (locale && locale.length <= 35) {
      return locale;
    }
  }

  throw new BadRequestException("Idioma inválido. Use uma etiqueta BCP 47.");
}
