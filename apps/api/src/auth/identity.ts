import {
  createParamDecorator,
  type ExecutionContext,
  UnauthorizedException,
} from "@nestjs/common";

export interface Identity {
  subject: string;
}

const identities = new WeakMap<object, Identity>();

export function setCurrentIdentity(request: object, identity: Identity): void {
  identities.set(request, identity);
}

export function getCurrentIdentity(request: object): Identity | undefined {
  return identities.get(request);
}

export const CurrentIdentity = createParamDecorator(
  (_data: unknown, context: ExecutionContext): Identity => {
    const identity = getCurrentIdentity(
      context.switchToHttp().getRequest<object>(),
    );
    if (!identity) {
      throw new UnauthorizedException();
    }

    return identity;
  },
);
