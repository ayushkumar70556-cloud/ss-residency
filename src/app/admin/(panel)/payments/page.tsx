"use client";
import Link from "next/link";
import { CreditCard, IndianRupee, Settings } from "lucide-react";
import { Card, ErrorBox, Loading, PageTitle, useAdminList } from "@/components/admin/ui";

type P = { _id: string; fullName?: string; accommodation?: string; checkIn?: string; checkOut?: string; amount: number; paidOnline?: number; payId?: string; paidAt?: string; paymentStatus?: string; status: string; updatedAt: string };
const rupee = (n = 0) => "₹" + n.toLocaleString("en-IN");
const d = (s?: string) => (s ? new Date(s).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—");

export default function PaymentsPage() {
  const { items, loading, error } = useAdminList<P>("/api/admin/enquiries?type=bookings&paid=1");
  const live = items.filter((p) => p.status !== "cancelled");
  const total = live.reduce((a, p) => a + (p.amount || 0), 0);
  const online = live.reduce((a, p) => a + (p.paidOnline || 0), 0);
  return (
    <>
      <PageTitle title="Payments" sub="Money received for bookings — online payments are added automatically, others you can enter in Bookings." action={<Link href="/admin/settings#payments" className="inline-flex items-center gap-2 rounded-full border border-charcoal/15 bg-white px-4 py-2 text-sm font-semibold"><Settings className="h-4 w-4" /> Payment settings</Link>} />
      <div className="mb-5 grid grid-cols-2 gap-3 sm:max-w-xl">
        <Card className="!p-4"><IndianRupee className="h-5 w-5 text-gold-dark" /><p className="mt-2 text-2xl font-extrabold">{rupee(total)}</p><p className="text-xs text-charcoal-500">Total received</p></Card>
        <Card className="!p-4"><CreditCard className="h-5 w-5 text-gold-dark" /><p className="mt-2 text-2xl font-extrabold">{rupee(online)}</p><p className="text-xs text-charcoal-500">Paid online</p></Card>
      </div>
      <ErrorBox msg={error} />
      {loading ? <Loading /> : items.length === 0 ? <Card><p className="text-sm text-charcoal-500">No payments yet.</p></Card> : (
        <div className="space-y-3">
          {items.map((p) => (
            <Card key={p._id} className="!p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold">{p.fullName || "Guest"} <span className="font-normal text-charcoal-500">· {!p.accommodation || p.accommodation === "No preference" ? "Any room" : p.accommodation}</span></p>
                  <p className="text-xs text-charcoal-500">Stay {d(p.checkIn)} → {d(p.checkOut)}{p.payId ? ` · Razorpay ${p.payId}` : ""}{p.paidAt ? ` · paid ${d(p.paidAt)}` : ""}</p>
                </div>
                <div className="flex items-center gap-2">
                  {p.paidOnline ? <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">Paid online</span> : <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">Entered by you</span>}
                  {p.status === "cancelled" && <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">Cancelled</span>}
                  <b className="text-lg">{rupee(p.amount)}</b>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
