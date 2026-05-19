import { Controller, Get } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { ServiceService } from "./service.service";

@ApiTags("services")
@Controller("services")
export class ServiceController {
  constructor(private readonly serviceService: ServiceService) {}

  @Get()
  list() {
    return this.serviceService.list();
  }
}
