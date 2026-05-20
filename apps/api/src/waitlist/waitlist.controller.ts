import { Body, Controller, Delete, Get, Param, Post, Query } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsDate, IsIn, IsOptional, IsString } from "class-validator";
import { CreateWaitlistEntryDto } from "./dto/create-waitlist-entry.dto";
import { WaitlistService } from "./waitlist.service";

class ListWaitlistQueryDto {
  @IsOptional() @Type(() => Date) @IsDate() from?: Date;
  @IsOptional() @Type(() => Date) @IsDate() to?: Date;
  @IsOptional() @IsString() serviceId?: string;
  @IsOptional() @IsString() clientId?: string;
  @IsOptional() @IsIn(["pending", "fulfilled", "cancelled"]) status?: "pending" | "fulfilled" | "cancelled";
}

@ApiTags("waitlist")
@Controller("waitlist")
export class WaitlistController {
  constructor(private readonly waitlistService: WaitlistService) {}

  @Get()
  list(@Query() query: ListWaitlistQueryDto) {
    return this.waitlistService.list(query);
  }

  @Post()
  create(@Body() dto: CreateWaitlistEntryDto) {
    return this.waitlistService.create(dto);
  }

  @Delete(":id")
  cancel(@Param("id") id: string) {
    return this.waitlistService.cancel(id);
  }

  @Post(":id/convert")
  convert(@Param("id") id: string) {
    return this.waitlistService.convertToBooking(id);
  }
}
