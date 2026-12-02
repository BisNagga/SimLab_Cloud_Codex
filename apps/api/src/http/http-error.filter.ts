import type { IncomingMessage, ServerResponse } from "node:http";
import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  type HttpServer,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import type { ErrorResponse } from "@simlab/contracts";
import { setRequestId } from "./request-id";

const publicErrors: Partial<Record<number, Omit<ErrorResponse, "request_id">>> =
  {
    400: { code: "BAD_REQUEST", message: "Requisição inválida." },
    401: { code: "UNAUTHORIZED", message: "Autenticação necessária." },
    403: { code: "FORBIDDEN", message: "Acesso negado." },
    404: { code: "NOT_FOUND", message: "Recurso não encontrado." },
    405: { code: "METHOD_NOT_ALLOWED", message: "Método não permitido." },
    409: { code: "CONFLICT", message: "Conflito ao processar a requisição." },
    413: {
      code: "PAYLOAD_TOO_LARGE",
      message: "Corpo da requisição muito grande.",
    },
    415: {
      code: "UNSUPPORTED_MEDIA_TYPE",
      message: "Formato da requisição incompatível.",
    },
    422: {
      code: "UNPROCESSABLE_ENTITY",
      message: "Conteúdo da requisição inválido.",
    },
    429: {
      code: "TOO_MANY_REQUESTS",
      message: "Limite de requisições atingido.",
    },
    500: {
      code: "INTERNAL_SERVER_ERROR",
      message: "Erro interno do servidor.",
    },
    503: {
      code: "SERVICE_UNAVAILABLE",
      message: "Serviço temporariamente indisponível.",
    },
  };

function getHttpStatus(exception: unknown): number {
  const status =
    exception instanceof HttpException
      ? exception.getStatus()
      : typeof exception === "object" &&
          exception !== null &&
          "statusCode" in exception
        ? exception.statusCode
        : undefined;

  return typeof status === "number" &&
    Number.isInteger(status) &&
    status >= 400 &&
    status <= 599
    ? status
    : HttpStatus.INTERNAL_SERVER_ERROR;
}

@Catch()
export class HttpErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpErrorFilter.name);

  constructor(private readonly adapter: HttpServer) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const response = http.getResponse<ServerResponse>();
    if (this.adapter.isHeadersSent(response)) {
      this.adapter.end(response);
      return;
    }

    const status = getHttpStatus(exception);
    const requestId = setRequestId(
      http.getRequest<IncomingMessage>(),
      response,
    );
    const safeError = publicErrors[status] ?? {
      code: `HTTP_${status}`,
      message: "Não foi possível concluir a requisição.",
    };
    const body: ErrorResponse = { ...safeError, request_id: requestId };

    if (status >= 500) {
      this.logger.error({ code: body.code, request_id: requestId, status });
    }

    response.setHeader("Cache-Control", "no-store");
    response.setHeader("Content-Type", "application/json; charset=utf-8");
    this.adapter.reply(response, body, status);
  }
}
