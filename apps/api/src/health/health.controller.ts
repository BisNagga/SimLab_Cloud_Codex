import { Controller, Get, Header } from "@nestjs/common";

interface HealthStatus {
  status: "ok";
}

@Controller("health")
export class HealthController {
  @Get("live")
  @Header("Cache-Control", "no-store")
  live(): HealthStatus {
    return { status: "ok" };
  }

  @Get("ready")
  @Header("Cache-Control", "no-store")
  ready(): HealthStatus {
    return { status: "ok" };
  }
}
