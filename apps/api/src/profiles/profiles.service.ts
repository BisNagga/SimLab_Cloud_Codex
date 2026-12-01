import {
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  ServiceUnavailableException,
  type OnModuleDestroy,
} from "@nestjs/common";
import {
  createDatabase,
  roleAssignments,
  userProfiles,
  type profileRole,
} from "@simlab/db";
import { and, eq, isNull } from "drizzle-orm";
import type { ProfilePreferences } from "./profile-preferences";

export const PROFILES_DATABASE_URL = Symbol("PROFILES_DATABASE_URL");
export type ProfileRole = (typeof profileRole.enumValues)[number];

export interface Profile {
  id: string;
  displayName: string | null;
  locale: string;
  roles: ProfileRole[];
}

const profileFields = {
  id: userProfiles.id,
  displayName: userProfiles.displayName,
  locale: userProfiles.locale,
};

@Injectable()
export class ProfilesService implements OnModuleDestroy {
  private readonly database: ReturnType<typeof createDatabase>;
  private readonly logger = new Logger(ProfilesService.name);

  constructor(@Inject(PROFILES_DATABASE_URL) connectionString: string) {
    this.database = createDatabase(connectionString);
    this.database.pool.on("error", () => {
      this.logger.error("Conexão ociosa ao banco de perfis interrompida.");
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.database.pool.end();
  }

  async getOrUpdateProfile(
    subject: string,
    preferences?: ProfilePreferences,
  ): Promise<Profile> {
    return this.executeDatabaseOperation(() =>
      this.database.db.transaction(async (tx) => {
        const [created] = await tx
          .insert(userProfiles)
          .values({ subjectOidc: subject })
          .onConflictDoNothing({ target: userProfiles.subjectOidc })
          .returning({ ...profileFields, deletedAt: userProfiles.deletedAt });

        // O lock na linha existente serializa alterações do perfil e de sua exclusão lógica.
        const current =
          created ??
          (
            await tx
              .select({ ...profileFields, deletedAt: userProfiles.deletedAt })
              .from(userProfiles)
              .where(eq(userProfiles.subjectOidc, subject))
              .for("update")
          )[0];

        if (!current || current.deletedAt !== null) {
          throw new ForbiddenException("Perfil indisponível.");
        }

        if (created) {
          await tx
            .insert(roleAssignments)
            .values({ userId: current.id, role: "viewer" });
        }

        let details: Omit<Profile, "roles"> | undefined = current;
        if (preferences) {
          [details] = await tx
            .update(userProfiles)
            .set({
              displayName: preferences.displayName,
              locale: preferences.locale,
            })
            .where(eq(userProfiles.id, current.id))
            .returning(profileFields);
        }
        if (!details) {
          throw new Error("Atualização de perfil sem resultado.");
        }

        const roles = await tx
          .select({ role: roleAssignments.role })
          .from(roleAssignments)
          .where(eq(roleAssignments.userId, current.id))
          .orderBy(roleAssignments.role);

        return {
          id: details.id,
          displayName: details.displayName,
          locale: details.locale,
          roles: roles.map(({ role }) => role),
        };
      }),
    );
  }

  async getRoles(subject: string): Promise<ProfileRole[]> {
    return this.executeDatabaseOperation(async () => {
      const roles = await this.database.db
        .select({ role: roleAssignments.role })
        .from(roleAssignments)
        .innerJoin(userProfiles, eq(userProfiles.id, roleAssignments.userId))
        .where(
          and(
            eq(userProfiles.subjectOidc, subject),
            isNull(userProfiles.deletedAt),
          ),
        )
        .orderBy(roleAssignments.role);

      return roles.map(({ role }) => role);
    });
  }

  private async executeDatabaseOperation<T>(
    operation: () => Promise<T>,
  ): Promise<T> {
    try {
      return await operation();
    } catch (error) {
      if (error instanceof ForbiddenException) {
        throw error;
      }

      this.logger.error("Falha ao acessar perfis no PostgreSQL.");
      throw new ServiceUnavailableException(
        "Perfis temporariamente indisponíveis.",
      );
    }
  }
}
