import { Controller, Get, Param, ParseUUIDPipe } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { ClientService } from "./client.service";

@ApiTags("clients")
@Controller("clients")
export class ClientController {
  constructor(private readonly clientService: ClientService) {}

  @Get()
  list() {
    return this.clientService.list();
  }

  @Get(":id")
  getById(@Param("id") id: string) {
    return this.clientService.getById(id);
  }
}
