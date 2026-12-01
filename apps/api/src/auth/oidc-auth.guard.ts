import {
  type CanActivate,
  type ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { setCurrentIdentity } from "./identity";
import { OIDC_VERIFIER, type VerifyToken } from "./oidc-token";

interface BearerRequest {
  headers: { authorization?: unknown };
}

interface BearerResponse {
  setHeader(name: string, value: string): void;
}

@Injectable()
export class OidcAuthGuard implements CanActivate {
  constructor(@Inject(OIDC_VERIFIER) private readonly verify: VerifyToken) {}

  async canActivate(context: ExecutionContext): Promise<true> {
    const http = context.switchToHttp();
    const request = http.getRequest<BearerRequest>();
    const authorization = request.headers.authorization;
    const token =
      typeof authorization === "string"
        ? /^Bearer +([\w-]+\.[\w-]+\.[\w-]+)$/i.exec(authorization)?.[1]
        : undefined;

    if (token) {
      const identity = await this.verify(token).catch(() => undefined);
      if (identity) {
        setCurrentIdentity(request, identity);
        return true;
      }
    }

    http.getResponse<BearerResponse>().setHeader("WWW-Authenticate", "Bearer");
    throw new UnauthorizedException();
  }
}
