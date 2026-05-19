import { Module } from "@nestjs/common";
import { ClientModule } from "./client/client.module";
import { PrismaModule } from "./prisma/prisma.module";
import { ServiceModule } from "./service/service.module";

@Module({
  imports: [PrismaModule, ServiceModule, ClientModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
