const fmt = (s?: string) =>
  s ? new Date(s + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "-";

export function nightsBetween(a?: string, b?: string) {
  if (!a || !b) return 0;
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000);
}

export function buildWhatsAppUrl(number: string, data: Record<string, string | number | undefined>) {
  const lines = [
    "Hello SS Residency Holiday Homes,",
    data.service ? `I would like to enquire about: ${data.service}.` : "I would like to enquire about a stay.",
    "",
    data.fullName ? `Name: ${data.fullName}` : "",
    data.phone ? `Phone: ${data.phone}` : "",
    data.email ? `Email: ${data.email}` : "",
    ...(data.service
      ? [data.checkIn ? `Date: ${fmt(data.checkIn as string)}` : ""]
      : [`Check-in: ${fmt(data.checkIn as string)}`, `Check-out: ${fmt(data.checkOut as string)}`, `Nights: ${nightsBetween(data.checkIn as string, data.checkOut as string)}`]),
    data.adults !== undefined ? `Adults: ${data.adults}` : "",
    data.children !== undefined ? `Children: ${data.children}` : "",
    data.guests !== undefined ? `Guests: ${data.guests}` : "",
    data.accommodation ? `Accommodation preference: ${data.accommodation}` : "",
    data.message ? `Message: ${data.message}` : "",
    "",
    data.service ? "Please share the details and charges. Thank you." : "Please let me know availability and pricing. Thank you.",
  ].filter((l, i, arr) => l !== "" || arr[i - 1] !== "");
  return `https://wa.me/${number}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export const todayISO = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};
export const addDaysISO = (iso: string, n: number) => {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + n);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};
