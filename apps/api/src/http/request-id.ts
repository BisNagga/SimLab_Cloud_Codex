import { randomUUID } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";

const requestIds = new WeakMap<IncomingMessage, string>();

export function setRequestId(
  request: IncomingMessage,
  response: ServerResponse,
): string {
  const id = requestIds.get(request) ?? randomUUID();
  requestIds.set(request, id);
  response.setHeader("X-Request-ID", id);
  return id;
}

export function requestIdMiddleware(
  request: IncomingMessage,
  response: ServerResponse,
  next: () => void,
): void {
  setRequestId(request, response);
  next();
}
