import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsDate, IsString } from "class-validator";

export class CreateBookingDto {
  @ApiProperty()
  @IsString()
  serviceId!: string;

  @ApiProperty()
  @IsString()
  clientId!: string;

  @ApiProperty({ type: String, format: "date-time" })
  @Type(() => Date)
  @IsDate()
  startTime!: Date;
}
