export const OPEN_HOUR = 9;
export const CLOSE_HOUR = 18;
export const SLOT_MINUTES = 30;

export const buildSlotsForDate = (dateISO: string): { value: string; label: string }[] => {
  if (!dateISO) return [];
  const slots: { value: string; label: string }[] = [];
  for (let h = OPEN_HOUR; h < CLOSE_HOUR; h++) {
    for (let m = 0; m < 60; m += SLOT_MINUTES) {
      const dt = new Date(`${dateISO}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00`);
      slots.push({
        value: dt.toISOString(),
        label: dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      });
    }
  }
  return slots;
};

export const todayISO = () => new Date().toISOString().slice(0, 10);

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString([], {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

export const formatPrice = (cents: number) => `$${(cents / 100).toFixed(2)}`;
