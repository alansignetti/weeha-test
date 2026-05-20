import { BadRequestException, NotFoundException } from "@nestjs/common";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { WaitlistService } from "./waitlist.service";

type PrismaMock = {
  waitlistEntry: {
    findUnique: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
  };
  booking: {
    findFirst: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
  };
  $transaction: ReturnType<typeof vi.fn>;
};

const pendingEntry = {
  id: "wl-1",
  serviceId: "svc-haircut",
  clientId: "client-amelia",
  startTime: new Date("2026-06-01T10:00:00.000Z"),
  status: "pending",
  service: { id: "svc-haircut", durationMinutes: 45 },
};

const buildPrisma = (): PrismaMock => ({
  waitlistEntry: { findUnique: vi.fn(), update: vi.fn() },
  booking: { findFirst: vi.fn(), create: vi.fn() },
  $transaction: vi.fn(),
});

describe("WaitlistService.convertToBooking", () => {
  let prisma: PrismaMock;
  let service: WaitlistService;

  beforeEach(() => {
    prisma = buildPrisma();
    service = new WaitlistService(prisma as never);
  });

  it("creates a booking, marks the entry fulfilled, and runs both writes in one transaction", async () => {
    prisma.waitlistEntry.findUnique.mockResolvedValue(pendingEntry);
    prisma.booking.findFirst.mockResolvedValue(null);

    const createdBooking = { id: "booking-1", serviceId: "svc-haircut", clientId: "client-amelia" };
    prisma.$transaction.mockResolvedValue([createdBooking, { ...pendingEntry, status: "fulfilled" }]);

    const result = await service.convertToBooking("wl-1");

    expect(result).toEqual(createdBooking);
    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(prisma.$transaction.mock.calls[0][0]).toHaveLength(2);
    const bookingCreateArg = prisma.booking.create.mock.calls[0][0] as {
      data: { serviceId: string; clientId: string; startTime: Date; endTime: Date };
    };
    expect(bookingCreateArg.data.startTime).toEqual(pendingEntry.startTime);
    expect(bookingCreateArg.data.endTime.getTime()).toBe(pendingEntry.startTime.getTime() + 45 * 60 * 1000);
    expect(prisma.waitlistEntry.update).toHaveBeenCalledWith({ where: { id: "wl-1" }, data: { status: "fulfilled" } });
  });

  it("throws NotFoundException when the entry does not exist", async () => {
    prisma.waitlistEntry.findUnique.mockResolvedValue(null);
    await expect(service.convertToBooking("missing")).rejects.toBeInstanceOf(NotFoundException);
  });

  it("throws BadRequestException when the entry is already fulfilled", async () => {
    prisma.waitlistEntry.findUnique.mockResolvedValue({ ...pendingEntry, status: "fulfilled" });
    await expect(service.convertToBooking("wl-1")).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it("throws BadRequestException when the slot has been taken by another booking", async () => {
    prisma.waitlistEntry.findUnique.mockResolvedValue(pendingEntry);
    prisma.booking.findFirst.mockResolvedValue({ id: "other-booking" });
    await expect(service.convertToBooking("wl-1")).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });
});
