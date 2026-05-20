import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Wipe in FK-safe order
  await prisma.waitlistEntry.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.client.deleteMany();
  await prisma.service.deleteMany();

  const services = await Promise.all([
    prisma.service.create({ data: { id: "svc-haircut", name: "Haircut", durationMinutes: 45, priceCents: 6500 } }),
    prisma.service.create({ data: { id: "svc-colour", name: "Hair Colour", durationMinutes: 120, priceCents: 18000 } }),
    prisma.service.create({ data: { id: "svc-blow-dry", name: "Blow Dry", durationMinutes: 30, priceCents: 4500 } }),
    prisma.service.create({ data: { id: "svc-manicure", name: "Manicure", durationMinutes: 45, priceCents: 5500 } }),
    prisma.service.create({ data: { id: "svc-facial", name: "Facial", durationMinutes: 60, priceCents: 9500 } }),
  ]);

  const clients = await Promise.all([
    prisma.client.create({ data: { id: "client-amelia", name: "Amelia Brown", phone: "+61400111222" } }),
    prisma.client.create({ data: { id: "client-jordan", name: "Jordan Reyes", phone: "+61400333444" } }),
    prisma.client.create({ data: { id: "client-priya", name: "Priya Patel", phone: "+61400555666" } }),
  ]);

  // Anchor bookings around "today" so the dataset always feels live.
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const at = (dayOffset: number, hour: number, minute = 0) => {
    const d = new Date(today);
    d.setDate(d.getDate() + dayOffset);
    d.setHours(hour, minute, 0, 0);
    return d;
  };

  const end = (start: Date, minutes: number) => new Date(start.getTime() + minutes * 60 * 1000);

  const bookings: Array<{ serviceId: string; clientId: string; startTime: Date; minutes: number }> = [
    { serviceId: "svc-haircut",  clientId: "client-amelia", startTime: at(0, 10),    minutes: 45 },
    { serviceId: "svc-colour",   clientId: "client-jordan", startTime: at(0, 13),    minutes: 120 },
    { serviceId: "svc-blow-dry", clientId: "client-priya",  startTime: at(0, 16),    minutes: 30 },
    { serviceId: "svc-haircut",  clientId: "client-jordan", startTime: at(1, 9),     minutes: 45 },
    { serviceId: "svc-facial",   clientId: "client-amelia", startTime: at(1, 11),    minutes: 60 },
    { serviceId: "svc-manicure", clientId: "client-priya",  startTime: at(2, 14),    minutes: 45 },
    { serviceId: "svc-haircut",  clientId: "client-amelia", startTime: at(3, 10),    minutes: 45 },
    { serviceId: "svc-colour",   clientId: "client-priya",  startTime: at(4, 13, 30), minutes: 120 },
  ];

  for (const b of bookings) {
    await prisma.booking.create({
      data: {
        serviceId: b.serviceId,
        clientId: b.clientId,
        startTime: b.startTime,
        endTime: end(b.startTime, b.minutes),
      },
    });
  }

  const waitlist: Array<{ serviceId: string; clientId: string; startTime: Date; notes?: string }> = [
    { serviceId: "svc-haircut", clientId: "client-jordan", startTime: at(0, 10), notes: "Anytime after lunch also works" },
    { serviceId: "svc-haircut", clientId: "client-priya",  startTime: at(0, 10), notes: "Will take any cancellation" },
    { serviceId: "svc-colour",  clientId: "client-priya",  startTime: at(0, 13) },
    { serviceId: "svc-haircut", clientId: "client-priya",  startTime: at(1, 9) },
  ];

  for (const w of waitlist) {
    await prisma.waitlistEntry.create({ data: w });
  }

  // eslint-disable-next-line no-console
  console.log(`Seeded ${services.length} services, ${clients.length} clients, ${bookings.length} bookings, ${waitlist.length} waitlist entries.`);
}

main()
  .catch((e) => {
    // eslint-disable-next-line no-console
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
