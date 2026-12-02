import {
  applyDecorators,
  Inject,
  Injectable,
  SetMetadata,
  UnauthorizedException,
  UseGuards,
  type CanActivate,
  type ExecutionContext,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { getCurrentIdentity, OidcAuthGuard } from "../auth";
import { ProfilesService, type ProfileRole } from "./profiles.service";

const requiredRoles = Symbol("requiredRoles");

export function RequireRoles(...roles: [ProfileRole, ...ProfileRole[]]) {
  return applyDecorators(
    SetMetadata(requiredRoles, roles),
    UseGuards(OidcAuthGuard, RolesGuard),
  );
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    @Inject(Reflector) private readonly reflector: Reflector,
    @Inject(ProfilesService) private readonly profiles: ProfilesService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<object>();
    const identity = getCurrentIdentity(request);
    if (!identity) {
      throw new UnauthorizedException("Autenticação necessária.");
    }

    const allowed = this.reflector.getAllAndOverride<ProfileRole[]>(
      requiredRoles,
      [context.getHandler(), context.getClass()],
    );
    if (!allowed?.length) {
      return false;
    }

    const roles = await this.profiles.getRoles(identity.subject);
    return allowed.some((role) => roles.includes(role));
  }
}
