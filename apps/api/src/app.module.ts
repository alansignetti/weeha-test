import { Module } from "@nestjs/common";
import { BookingModule } from "./booking/booking.module";
import { ClientModule } from "./client/client.module";
import { PrismaModule } from "./prisma/prisma.module";
import { ServiceModule } from "./service/service.module";
import { WaitlistModule } from "./waitlist/waitlist.module";

@Module({
  imports: [PrismaModule, ServiceModule, ClientModule, BookingModule, WaitlistModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
