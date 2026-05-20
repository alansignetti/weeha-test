export type Service = {
  id: string;
  name: string;
  durationMinutes: number;
  priceCents: number;
  createdAt: string;
  updatedAt: string;
};

export type Client = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Booking = {
  id: string;
  serviceId: string;
  clientId: string;
  startTime: string;
  endTime: string;
  status: "confirmed" | "cancelled";
  service: Service;
  client: Client;
  createdAt: string;
  updatedAt: string;
};

export type WaitlistStatus = "pending" | "fulfilled" | "cancelled";

export type WaitlistEntry = {
  id: string;
  serviceId: string;
  clientId: string;
  startTime: string;
  notes: string | null;
  status: WaitlistStatus;
  service: Service;
  client: Client;
  slotAvailable?: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ApiError = {
  statusCode: number;
  message: string | string[];
  error?: string;
};
