import { Body, Controller, Delete, Get, Param, Post, Query } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsDate, IsOptional, IsString } from "class-validator";
import { BookingService } from "./booking.service";
import { CreateBookingDto } from "./dto/create-booking.dto";

class ListBookingsQueryDto {
  @IsOptional() @Type(() => Date) @IsDate() from?: Date;
  @IsOptional() @Type(() => Date) @IsDate() to?: Date;
  @IsOptional() @IsString() serviceId?: string;
  @IsOptional() @IsString() clientId?: string;
}

@ApiTags("bookings")
@Controller("bookings")
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  @Get()
  list(@Query() query: ListBookingsQueryDto) {
    return this.bookingService.list(query);
  }

  @Post()
  create(@Body() dto: CreateBookingDto) {
    return this.bookingService.create(dto);
  }

  @Delete(":id")
  cancel(@Param("id") id: string) {
    return this.bookingService.cancel(id);
  }
}
