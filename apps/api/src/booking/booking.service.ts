import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateBookingDto } from "./dto/create-booking.dto";

@Injectable()
export class BookingService {
  constructor(private readonly prisma: PrismaService) {}

  list(filters: { from?: Date; to?: Date; serviceId?: string; clientId?: string }) {
    return this.prisma.booking.findMany({
      where: {
        status: "confirmed",
        startTime: filters.from || filters.to ? { gte: filters.from, lt: filters.to } : undefined,
        serviceId: filters.serviceId,
        clientId: filters.clientId,
      },
      include: { service: true, client: true },
      orderBy: { startTime: "asc" },
    });
  }

  async create(input: CreateBookingDto) {
    const service = await this.prisma.service.findUnique({ where: { id: input.serviceId } });
    if (!service) throw new NotFoundException(`Service ${input.serviceId} not found`);

    const client = await this.prisma.client.findUnique({ where: { id: input.clientId } });
    if (!client) throw new NotFoundException(`Client ${input.clientId} not found`);

    const endTime = new Date(input.startTime.getTime() + service.durationMinutes * 60 * 1000);

    const conflict = await this.prisma.booking.findFirst({
      where: {
        serviceId: input.serviceId,
        status: "confirmed",
        startTime: input.startTime,
      },
    });
    if (conflict) {
      throw new BadRequestException("That slot is already booked for this service");
    }

    return this.prisma.booking.create({
      data: {
        serviceId: input.serviceId,
        clientId: input.clientId,
        startTime: input.startTime,
        endTime,
      },
      include: { service: true, client: true },
    });
  }

  async cancel(id: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException(`Booking ${id} not found`);
    return this.prisma.booking.update({
      where: { id },
      data: { status: "cancelled" },
      include: { service: true, client: true },
    });
  }
}
