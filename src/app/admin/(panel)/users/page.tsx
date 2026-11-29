"use client";
import Link from "next/link";
import { MessageCircle, Phone, Mail } from "lucide-react";
import { Card, ErrorBox, Loading, PageTitle, useAdminList } from "@/components/admin/ui";

type U = { _id: string; name: string; email: string; phone?: string; createdAt: string; bookings: number };

export default function UsersPage() {
  const { items, loading, error } = useAdminList<U>("/api/admin/users");
  return (
    <>
      <PageTitle title="Users" sub="Guests who made an account on your website. Passwords are never shown." />
      <ErrorBox msg={error} />
      {loading ? <Loading /> : items.length === 0 ? (
        <Card><p className="text-sm text-charcoal-500">No guest accounts yet. When someone signs up on the website, they will appear here.</p></Card>
      ) : (
        <Card className="!p-0 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead><tr className="bg-[#EFE9DA] text-xs uppercase tracking-wide text-charcoal-500">
              <th className="px-5 py-3">Name</th><th className="px-5 py-3">Contact</th><th className="px-5 py-3">Joined</th><th className="px-5 py-3">Bookings</th>
            </tr></thead>
            <tbody>
              {items.map((u) => (
                <tr key={u._id} className="border-b border-charcoal/5 last:border-0">
                  <td className="px-5 py-3 font-semibold">{u.name}</td>
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap gap-3">
                      <a href={`mailto:${u.email}`} className="flex items-center gap-1 text-forest"><Mail className="h-4 w-4" />{u.email}</a>
                      {u.phone && <a href={`tel:${u.phone}`} className="flex items-center gap-1 text-forest"><Phone className="h-4 w-4" />{u.phone}</a>}
                      {u.phone && <a href={`https://wa.me/${u.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[#11713a]"><MessageCircle className="h-4 w-4" />WhatsApp</a>}
                    </div>
                  </td>
                  <td className="px-5 py-3">{new Date(u.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</td>
                  <td className="px-5 py-3">{u.bookings > 0 ? <Link href={`/admin/enquiries?type=bookings&q=${encodeURIComponent(u.email)}`} className="font-semibold text-forest underline">{u.bookings}</Link> : 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}
