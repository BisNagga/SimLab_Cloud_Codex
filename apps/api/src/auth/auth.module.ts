import { type DynamicModule, Module } from "@nestjs/common";
import { OidcAuthGuard } from "./oidc-auth.guard";
import { type OidcConfig, validateOidcConfig } from "./oidc-config";
import {
  createTokenVerifier,
  OIDC_VERIFIER,
  type VerifyToken,
} from "./oidc-token";

@Module({})
export class AuthModule {
  static configure(config?: OidcConfig): DynamicModule {
    const useFactory = async (): Promise<VerifyToken> => {
      if (!config) {
        return async () => undefined;
      }

      return createTokenVerifier(config, validateOidcConfig(config));
    };

    return {
      module: AuthModule,
      providers: [OidcAuthGuard, { provide: OIDC_VERIFIER, useFactory }],
      exports: [OidcAuthGuard, OIDC_VERIFIER],
    };
  }
}
