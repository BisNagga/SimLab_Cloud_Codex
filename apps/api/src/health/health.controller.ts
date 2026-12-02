import { Controller, Get, Header } from "@nestjs/common";
import type { Health } from "@simlab/contracts";

@Controller("health")
export class HealthController {
  @Get("live")
  @Header("Cache-Control", "no-store")
  live(): Health {
    return { status: "ok" };
  }

  @Get("ready")
  @Header("Cache-Control", "no-store")
  ready(): Health {
    return { status: "ok" };
  }
}
