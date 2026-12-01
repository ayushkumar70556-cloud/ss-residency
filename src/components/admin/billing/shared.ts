export type Line = { description: string; sac: string; qty: number; unit: string; rate: number; taxPercent: number };
export type Payment = { _id: string; date: string; amount: number; method: string; ref?: string; note?: string };
export type Customer = { name: string; phone: string; email: string; address: string; gstin: string };
export type Doc = {
  _id: string; kind: "quote" | "invoice"; number: string; date: string; dueDate?: string; status: string;
  customer: Customer; customerKey: string; items: Line[]; discount: number; interState: boolean;
  subtotal: number; taxTotal: number; total: number; paid: number; balance: number; payments: Payment[];
  notes: string; terms: string; enquiry?: string; fromQuote?: string; toInvoice?: string; createdAt: string;
};
export type Biz = {
  businessName: string; address: string; phone: string; email: string; gstin: string; stateCode: string;
  invoicePrefix: string; quotePrefix: string; defaultTax: number; sac: string;
  bankName: string; accountName: string; accountNumber: string; ifsc: string; upiId: string; terms: string; footer: string;
};

export const inr = (n = 0) => "₹" + (Math.round(n * 100) / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const inr0 = (n = 0) => "₹" + Math.round(n).toLocaleString("en-IN");
export const fdate = (s?: string) => (s ? new Date(s).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) : "—");
export const isoDay = (s?: string | Date) => (s ? new Date(new Date(s).getTime() + 5.5 * 3600_000).toISOString().slice(0, 10) : "");
export const todayIso = () => isoDay(new Date());

export const STATUS: Record<string, { t: string; c: string }> = {
  draft: { t: "Draft", c: "bg-slate-100 text-slate-700" },
  sent: { t: "Sent", c: "bg-blue-100 text-blue-800" },
  accepted: { t: "Accepted", c: "bg-emerald-100 text-emerald-800" },
  rejected: { t: "Rejected", c: "bg-red-100 text-red-700" },
  converted: { t: "Invoiced", c: "bg-violet-100 text-violet-800" },
  unpaid: { t: "Unpaid", c: "bg-amber-100 text-amber-800" },
  partial: { t: "Part paid", c: "bg-orange-100 text-orange-800" },
  paid: { t: "Paid", c: "bg-emerald-100 text-emerald-800" },
  cancelled: { t: "Cancelled", c: "bg-red-100 text-red-700" },
};

/** Same maths as the server (discount before tax, spread across lines). */
export function totals(items: Line[], discount = 0, paid = 0) {
  const gross = items.reduce((a, i) => a + (Number(i.qty) || 0) * (Number(i.rate) || 0), 0);
  const disc = Math.min(discount || 0, gross);
  const f = gross > 0 ? (gross - disc) / gross : 1;
  const byRate = new Map<number, { taxable: number; tax: number }>();
  for (const i of items) {
    const taxable = (Number(i.qty) || 0) * (Number(i.rate) || 0) * f;
    const r = Number(i.taxPercent) || 0;
    const cur = byRate.get(r) || { taxable: 0, tax: 0 };
    byRate.set(r, { taxable: cur.taxable + taxable, tax: cur.tax + (taxable * r) / 100 });
  }
  const tax = [...byRate.values()].reduce((a, v) => a + v.tax, 0);
  const total = Math.round((gross - disc + tax) * 100) / 100;
  return { gross, disc, tax: Math.round(tax * 100) / 100, total, byRate: [...byRate.entries()].filter(([r]) => r > 0).sort((a, b) => a[0] - b[0]), balance: Math.round((total - paid) * 100) / 100 };
}

const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const two = (n: number) => (n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]}${n % 10 ? " " + ONES[n % 10] : ""}`);
const three = (n: number) => `${n >= 100 ? ONES[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " " : "") : ""}${n % 100 ? two(n % 100) : ""}`;
/** 125000.5 → "Rupees One Lakh Twenty Five Thousand and Fifty Paise Only" (Indian numbering). */
export function inWords(amount: number) {
  const rupees = Math.floor(amount), paise = Math.round((amount - rupees) * 100);
  const parts: string[] = [];
  let n = rupees;
  const cr = Math.floor(n / 1e7); n %= 1e7;
  const lk = Math.floor(n / 1e5); n %= 1e5;
  const th = Math.floor(n / 1e3); n %= 1e3;
  if (cr) parts.push(`${three(cr)} Crore`);
  if (lk) parts.push(`${two(lk)} Lakh`);
  if (th) parts.push(`${two(th)} Thousand`);
  if (n) parts.push(three(n));
  const r = parts.length ? parts.join(" ") : "Zero";
  return `Rupees ${r}${paise ? ` and ${two(paise)} Paise` : ""} Only`;
}
