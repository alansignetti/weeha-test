import { Formik, Form } from "formik";
import { useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { toast } from "sonner";
import { z } from "zod";
import { Header } from "@/components/header";
import { Button } from "@/shared/ui/button";
import { FormikSelect } from "@/shared/ui/formik/formik-select";
import { FormikInput } from "@/shared/ui/formik/formik-input";
import { FormikTextarea } from "@/shared/ui/formik/formik-textarea";
import { withZodSchema } from "@/shared/ui/formik/with-zod-schema";
import { useSafeMutation, useSafeQuery } from "@/hooks/query/use-safe-query";
import { useCurrentUser } from "@/providers/user-provider";
import { BookingService } from "@/services/booking-service";
import { ServiceService } from "@/services/service-service";
import { WaitlistService } from "@/services/waitlist-service";
import { buildSlotsForDate, formatPrice, todayISO } from "@/utils/datetime";

const schema = z.object({
  serviceId: z.string().min(1, "Pick a service"),
  date: z.string().min(1, "Pick a date"),
  startTime: z.string().min(1, "Pick a time"),
  notes: z.string().max(500).optional(),
});

type FormValues = z.infer<typeof schema>;

const initial: FormValues = { serviceId: "", date: todayISO(), startTime: "", notes: "" };

export default function BookPage() {
  const { user } = useCurrentUser();
  const router = useRouter();
  const queryClient = useQueryClient();
  const services = useSafeQuery({ queryKey: ["services"], queryFn: () => ServiceService.list() });

  const bookingMutation = useSafeMutation({
    mutationFn: BookingService.create,
    onSuccess: () => {
      toast.success("Booked!");
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      queryClient.invalidateQueries({ queryKey: ["waitlist"] });
      router.push({ pathname: "/my-waitlist", query: router.query });
    },
  });

  const waitlistMutation = useSafeMutation({
    mutationFn: WaitlistService.create,
    onSuccess: () => {
      toast.success("Added to the waitlist");
      queryClient.invalidateQueries({ queryKey: ["waitlist"] });
      router.push({ pathname: "/my-waitlist", query: router.query });
    },
  });

  if (user.kind !== "client") {
    return (
      <div className="min-h-full">
        <Header />
        <main className="mx-auto max-w-2xl p-6">
          <div className="rounded-lg border border-ink-line bg-white p-6 text-sm">
            <p className="font-medium text-ink">Switch to a client to book.</p>
            <p className="mt-1 text-ink-muted">Use the &quot;View as&quot; selector in the header.</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-full">
      <Header />
      <main className="mx-auto max-w-2xl space-y-6 p-6">
        <div>
          <h1 className="text-2xl font-semibold text-navy-130">Book a service</h1>
          <p className="mt-1 text-sm text-ink-muted">Pick a service and time. If the slot is taken you can join the waitlist.</p>
        </div>

        <Formik<FormValues>
          initialValues={initial}
          validate={withZodSchema(schema)}
          onSubmit={() => {}}
        >
          {({ values, setFieldValue, isSubmitting }) => (
            <BookFormBody
              values={values}
              setFieldValue={setFieldValue}
              isSubmitting={isSubmitting}
              servicesLoading={services.isLoading}
              servicesData={services.data ?? []}
              clientId={user.clientId}
              onBook={(v) => bookingMutation.mutate({ serviceId: v.serviceId, clientId: user.clientId, startTime: v.startTime })}
              onJoinWaitlist={(v) =>
                waitlistMutation.mutate({
                  serviceId: v.serviceId,
                  clientId: user.clientId,
                  startTime: v.startTime,
                  notes: v.notes || undefined,
                })
              }
              isBooking={bookingMutation.isPending}
              isJoining={waitlistMutation.isPending}
            />
          )}
        </Formik>

        <p className="text-xs text-ink-muted">
          Want to see what you&apos;re already on?{" "}
          <Link className="underline" href={{ pathname: "/my-waitlist", query: router.query }}>
            View my waitlist
          </Link>
        </p>
      </main>
    </div>
  );
}

type BodyProps = {
  values: FormValues;
  setFieldValue: (field: string, value: unknown) => void;
  isSubmitting: boolean;
  servicesLoading: boolean;
  servicesData: { id: string; name: string; durationMinutes: number; priceCents: number }[];
  clientId: string;
  onBook: (v: FormValues) => void;
  onJoinWaitlist: (v: FormValues) => void;
  isBooking: boolean;
  isJoining: boolean;
};

function BookFormBody({
  values,
  setFieldValue,
  servicesData,
  servicesLoading,
  onBook,
  onJoinWaitlist,
  isBooking,
  isJoining,
}: BodyProps) {
  const slots = useMemo(() => buildSlotsForDate(values.date), [values.date]);

  const dayRange = useMemo(() => {
    if (!values.date) return null;
    const from = new Date(`${values.date}T00:00:00`).toISOString();
    const to = new Date(`${values.date}T23:59:59`).toISOString();
    return { from, to };
  }, [values.date]);

  const dayBookings = useSafeQuery({
    queryKey: ["bookings", values.serviceId, dayRange?.from],
    queryFn: () => BookingService.list({ serviceId: values.serviceId, from: dayRange!.from, to: dayRange!.to }),
    enabled: Boolean(values.serviceId && dayRange),
  });

  const takenStarts = useMemo(() => {
    const set = new Set<string>();
    for (const b of dayBookings.data ?? []) set.add(new Date(b.startTime).toISOString());
    return set;
  }, [dayBookings.data]);

  const isSlotTaken = Boolean(values.startTime) && takenStarts.has(values.startTime);
  const selectedService = servicesData.find((s) => s.id === values.serviceId);

  const slotOptions = slots.map((s) => ({
    value: s.value,
    label: takenStarts.has(s.value) ? `${s.label} — taken` : s.label,
  }));

  return (
    <Form className="space-y-5 rounded-lg border border-ink-line bg-white p-6 shadow-sm">
      <FormikSelect
        name="serviceId"
        label="Service"
        placeholder={servicesLoading ? "Loading…" : "Select a service"}
        options={servicesData.map((s) => ({
          value: s.id,
          label: `${s.name} · ${s.durationMinutes} min · ${formatPrice(s.priceCents)}`,
        }))}
        onChange={(e) => {
          setFieldValue("serviceId", e.target.value);
          setFieldValue("startTime", "");
        }}
      />

      <FormikInput
        name="date"
        label="Date"
        type="date"
        min={todayISO()}
        onChange={(e) => {
          setFieldValue("date", e.target.value);
          setFieldValue("startTime", "");
        }}
      />

      <FormikSelect
        name="startTime"
        label="Time"
        placeholder={values.serviceId ? "Select a time" : "Pick a service first"}
        disabled={!values.serviceId}
        options={slotOptions}
      />

      {selectedService && values.startTime && (
        <div
          className={
            isSlotTaken
              ? "rounded-md border border-salmon-90 bg-salmon-10 p-4 text-sm"
              : "rounded-md border border-navy-40 bg-navy-10 p-4 text-sm"
          }
        >
          {isSlotTaken ? (
            <>
              <p className="font-medium text-salmon-110">That slot is already booked.</p>
              <p className="mt-1 text-ink-muted">Join the waitlist and we&apos;ll let you know if it frees up.</p>
            </>
          ) : (
            <>
              <p className="font-medium text-navy-130">Slot available.</p>
              <p className="mt-1 text-ink-muted">Confirm to book this time.</p>
            </>
          )}
        </div>
      )}

      {isSlotTaken && (
        <FormikTextarea name="notes" label="Notes (optional)" placeholder="Any flexibility, preferences, etc." maxLength={500} />
      )}

      <div className="flex justify-end gap-2 pt-2">
        {isSlotTaken ? (
          <Button variant="secondary" disabled={isJoining || !values.startTime} onClick={() => onJoinWaitlist(values)}>
            {isJoining ? "Joining…" : "Join waitlist"}
          </Button>
        ) : (
          <Button variant="primary" disabled={isBooking || !values.startTime} onClick={() => onBook(values)}>
            {isBooking ? "Booking…" : "Book this slot"}
          </Button>
        )}
      </div>
    </Form>
  );
}
