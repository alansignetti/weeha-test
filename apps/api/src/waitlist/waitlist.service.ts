import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateWaitlistEntryDto } from "./dto/create-waitlist-entry.dto";

type ListFilters = {
  from?: Date;
  to?: Date;
  serviceId?: string;
  clientId?: string;
  status?: "pending" | "fulfilled" | "cancelled";
};

@Injectable()
export class WaitlistService {
  constructor(private readonly prisma: PrismaService) {}

  async list(filters: ListFilters) {
    const entries = await this.prisma.waitlistEntry.findMany({
      where: {
        status: filters.status,
        serviceId: filters.serviceId,
        clientId: filters.clientId,
        startTime:
          filters.from || filters.to
            ? { gte: filters.from, lt: filters.to }
            : undefined,
      },
      include: { service: true, client: true },
      orderBy: { startTime: "asc" },
    });

    const pending = entries.filter(
      (e: { status: string }) => e.status === "pending"
    );
    const slotKeys = pending.map(
      (e: { serviceId: string; startTime: Date }) => ({
        serviceId: e.serviceId,
        startTime: e.startTime,
      })
    );
    const conflicts = slotKeys.length
      ? await this.prisma.booking.findMany({
          where: { status: "confirmed", OR: slotKeys },
          select: { serviceId: true, startTime: true },
        })
      : [];

    const takenKey = (s: string, t: Date) => `${s}::${t.toISOString()}`;
    const taken = new Set(
      conflicts.map((b: { serviceId: string; startTime: Date }) =>
        takenKey(b.serviceId, b.startTime)
      )
    );

    return entries.map(
      (e: { status: string; serviceId: string; startTime: Date }) => ({
        ...e,
        slotAvailable:
          e.status === "pending" &&
          !taken.has(takenKey(e.serviceId, e.startTime)),
      })
    );
  }

  async create(input: CreateWaitlistEntryDto) {
    const service = await this.prisma.service.findUnique({
      where: { id: input.serviceId },
    });
    if (!service)
      throw new NotFoundException(`Service ${input.serviceId} not found`);

    const client = await this.prisma.client.findUnique({
      where: { id: input.clientId },
    });
    if (!client)
      throw new NotFoundException(`Client ${input.clientId} not found`);

    const duplicate = await this.prisma.waitlistEntry.findFirst({
      where: {
        serviceId: input.serviceId,
        clientId: input.clientId,
        startTime: input.startTime,
        status: "pending",
      },
    });
    if (duplicate) {
      throw new BadRequestException(
        "You are already on the waitlist for this slot"
      );
    }

    return this.prisma.waitlistEntry.create({
      data: {
        serviceId: input.serviceId,
        clientId: input.clientId,
        startTime: input.startTime,
        notes: input.notes,
      },
      include: { service: true, client: true },
    });
  }

  async cancel(id: string) {
    const entry = await this.prisma.waitlistEntry.findUnique({ where: { id } });
    if (!entry) throw new NotFoundException(`Waitlist entry ${id} not found`);
    if (entry.status !== "pending") {
      throw new BadRequestException(`Cannot cancel a ${entry.status} entry`);
    }
    return this.prisma.waitlistEntry.update({
      where: { id },
      data: { status: "cancelled" },
      include: { service: true, client: true },
    });
  }

  async convertToBooking(id: string) {
    const entry = await this.prisma.waitlistEntry.findUnique({
      where: { id },
      include: { service: true },
    });
    if (!entry) throw new NotFoundException(`Waitlist entry ${id} not found`);
    if (entry.status !== "pending") {
      throw new BadRequestException(`Cannot convert a ${entry.status} entry`);
    }

    const conflict = await this.prisma.booking.findFirst({
      where: {
        serviceId: entry.serviceId,
        status: "confirmed",
        startTime: entry.startTime,
      },
    });
    if (conflict) {
      throw new BadRequestException(
        "That slot is already booked. Cancel the existing booking first."
      );
    }

    const endTime = new Date(
      entry.startTime.getTime() + entry.service.durationMinutes * 60 * 1000
    );

    const [booking] = await this.prisma.$transaction([
      this.prisma.booking.create({
        data: {
          serviceId: entry.serviceId,
          clientId: entry.clientId,
          startTime: entry.startTime,
          endTime,
        },
        include: { service: true, client: true },
      }),
      this.prisma.waitlistEntry.update({
        where: { id: entry.id },
        data: { status: "fulfilled" },
      }),
    ]);

    // eslint-disable-next-line no-console
    console.log(
      `[notification] Waitlist entry ${entry.id} converted -> booking ${booking.id}. Would notify client ${entry.clientId}.`
    );

    return booking;
  }
}
