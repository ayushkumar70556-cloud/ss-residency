"use client";
import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { Card, ErrorBox, Loading, PageTitle, Toast, api } from "@/components/admin/ui";
import { ChangePassword } from "@/components/admin/ChangePassword";
import VideoUpload from "@/components/admin/VideoUpload";

type Amen = { key: string; label: string; description: string; icon: string; confirmed: boolean };
type Offer = { enabled: boolean; text: string; cta: string; link: string };
type Pay = { enabled: boolean; advancePercent: number; upiId: string; upiName: string };
type Bill = { businessName: string; address: string; phone: string; email: string; gstin: string; stateCode: string; invoicePrefix: string; quotePrefix: string; defaultTax: number; sac: string; bankName: string; accountName: string; accountNumber: string; ifsc: string; upiId: string; terms: string; footer: string };
type S = { billing: Bill; heroVideo: string; payment: Pay; offer: Offer; phone: string; whatsapp: string; email: string; addressLine: string; mapEmbedUrl: string; social: { instagram?: string; facebook?: string; youtube?: string }; amenities: Amen[]; content: { heroTitle: string; heroSubtitle: string; aboutTitle: string; aboutText: string } };

export default function SettingsPage() {
  const [s, setS] = useState<S | null>(null);
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ msg: "", type: "ok" as "ok" | "err" });

  useEffect(() => { api("/api/admin/settings", "GET").then((d) => setS(d.settings)).catch((e) => setErr(e.message)); }, []);
  if (err) return <ErrorBox msg={err} />;
  if (!s) return <Loading />;

  const save = async () => {
    setSaving(true);
    try { const d = await api("/api/admin/settings", "PUT", s); setS(d.settings); setToast({ msg: "Settings saved — website updated", type: "ok" }); }
    catch (e) { setToast({ msg: (e as Error).message, type: "err" }); } finally { setSaving(false); }
  };
  const c = (k: keyof S["content"], v: string) => setS({ ...s, content: { ...s.content, [k]: v } });

  return (
    <>
      <PageTitle title="Settings & Content" sub="Contact details, map, amenities and homepage text" action={<button onClick={save} disabled={saving} className="btn-forest"><Save className="h-4 w-4" /> {saving ? "Saving…" : "Save all"}</button>} />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-2xl text-forest">Contact details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Phone</label><input className="field" value={s.phone} onChange={(e) => setS({ ...s, phone: e.target.value })} /></div>
            <div><label className="label">WhatsApp (digits with country code)</label><input className="field" value={s.whatsapp} onChange={(e) => setS({ ...s, whatsapp: e.target.value.replace(/\D/g, "") })} placeholder="919876543210" /></div>
            <div className="sm:col-span-2"><label className="label">Email</label><input className="field" type="email" value={s.email} onChange={(e) => setS({ ...s, email: e.target.value })} /></div>
            <div className="sm:col-span-2"><label className="label">Address</label><input className="field" value={s.addressLine} onChange={(e) => setS({ ...s, addressLine: e.target.value })} /></div>
            <div className="sm:col-span-2"><label className="label">Google Maps embed URL (verified property location)</label><input className="field" value={s.mapEmbedUrl} onChange={(e) => setS({ ...s, mapEmbedUrl: e.target.value })} /></div>
            {(["instagram", "facebook", "youtube"] as const).map((k) => (
              <div key={k}><label className="label">{k} URL</label><input className="field" value={s.social[k] || ""} onChange={(e) => setS({ ...s, social: { ...s.social, [k]: e.target.value } })} /></div>
            ))}
          </div>
        </Card>
        <Card className="scroll-mt-28">
          <h2 id="content" className="mb-4 scroll-mt-28 text-2xl text-forest">Homepage content</h2>
          <div className="space-y-4">
            <div><label className="label">Hero heading</label><input className="field" value={s.content.heroTitle} onChange={(e) => c("heroTitle", e.target.value)} /></div>
            <div><label className="label">Hero subtitle</label><textarea rows={2} className="field py-3" value={s.content.heroSubtitle} onChange={(e) => c("heroSubtitle", e.target.value)} /></div>
            <div><label className="label">About heading</label><input className="field" value={s.content.aboutTitle} onChange={(e) => c("aboutTitle", e.target.value)} /></div>
            <div><label className="label">About text (blank line = new paragraph)</label><textarea rows={7} className="field py-3" value={s.content.aboutText} onChange={(e) => c("aboutText", e.target.value)} /></div>
          </div>
        </Card>
        <Card className="xl:col-span-2">
          <h2 className="mb-1 text-2xl text-forest">Announcement banner</h2>
          <p className="mb-4 text-sm text-charcoal-500">Shown above the header on every page (e.g. festive season, new rooms). Keep it factual.</p>
          <label className="mb-4 flex items-center gap-2 text-sm"><input type="checkbox" checked={s.offer.enabled} onChange={(e) => setS({ ...s, offer: { ...s.offer, enabled: e.target.checked } })} /> Show banner</label>
          <div className="grid gap-4 md:grid-cols-[2fr_1fr_1fr]">
            <div><label className="label">Message</label><input className="field" maxLength={200} value={s.offer.text} onChange={(e) => setS({ ...s, offer: { ...s.offer, text: e.target.value } })} /></div>
            <div><label className="label">Button text</label><input className="field" maxLength={40} value={s.offer.cta} onChange={(e) => setS({ ...s, offer: { ...s.offer, cta: e.target.value } })} /></div>
            <div><label className="label">Button link</label><input className="field" value={s.offer.link} onChange={(e) => setS({ ...s, offer: { ...s.offer, link: e.target.value } })} placeholder="/#booking" /></div>
          </div>
        </Card>
        <Card className="xl:col-span-2">
          <h2 id="amenities" className="mb-1 scroll-mt-28 text-2xl text-forest">Amenities</h2>
          <p className="mb-4 text-sm text-charcoal-500">Tick “Confirmed” only for amenities the property actually offers. Unconfirmed amenities are hidden in production.</p>
          <div className="grid gap-3 md:grid-cols-2">
            {s.amenities.map((a, i) => (
              <div key={a.key} className="grid grid-cols-[1fr_auto] gap-2 border border-charcoal/10 p-3">
                <input className="field !min-h-[40px]" value={a.label} onChange={(e) => setS({ ...s, amenities: s.amenities.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} aria-label="Label" />
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={a.confirmed} onChange={(e) => setS({ ...s, amenities: s.amenities.map((x, j) => (j === i ? { ...x, confirmed: e.target.checked } : x)) })} /> Confirmed</label>
                <input className="field col-span-2 !min-h-[40px] text-sm" value={a.description} onChange={(e) => setS({ ...s, amenities: s.amenities.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)) })} aria-label="Description" />
              </div>
            ))}
          </div>
        </Card>
        <Card className="xl:col-span-2">
          <h2 id="payments" className="mb-1 scroll-mt-28 text-2xl text-forest">Online payment</h2>
          <p className="mb-4 text-sm text-charcoal-500">Guests can pay after they book. The amount = room price per night × nights (set prices in Rooms). Card/UPI payments through Razorpay start working once the Razorpay keys are added in Vercel; a UPI ID works right away.</p>
          <label className="mb-4 flex items-center gap-2 text-sm"><input type="checkbox" checked={s.payment.enabled} onChange={(e) => setS({ ...s, payment: { ...s.payment, enabled: e.target.checked } })} /> Show “Pay” option to guests</label>
          <div className="grid gap-4 md:grid-cols-3">
            <div><label className="label">Advance to collect online (%)</label>
              <select className="field" value={s.payment.advancePercent} onChange={(e) => setS({ ...s, payment: { ...s.payment, advancePercent: Number(e.target.value) } })}>
                {[100, 50, 30, 25, 20, 10].map((v) => <option key={v} value={v}>{v === 100 ? "Full amount (100%)" : `${v}% advance`}</option>)}
              </select></div>
            <div><label className="label">Your UPI ID (optional)</label><input className="field" placeholder="example@okhdfcbank" value={s.payment.upiId} onChange={(e) => setS({ ...s, payment: { ...s.payment, upiId: e.target.value.trim() } })} /></div>
            <div><label className="label">Name shown in UPI app</label><input className="field" value={s.payment.upiName} onChange={(e) => setS({ ...s, payment: { ...s.payment, upiName: e.target.value } })} /></div>
          </div>
        </Card>
        <Card className="xl:col-span-2">
          <h2 id="billing" className="mb-1 scroll-mt-28 text-2xl text-forest">Billing details</h2>
          <p className="mb-4 text-sm text-charcoal-500">Printed on every quotation, invoice and statement. Ask your accountant which GST rate applies to your rooms and services.</p>
          <div className="grid gap-4 md:grid-cols-3">
            {([
              ["businessName", "Business name"], ["phone", "Phone"], ["email", "Email"],
              ["gstin", "GSTIN (leave empty if not registered)"], ["sac", "Default SAC code"], ["defaultTax", "Default GST %"],
              ["invoicePrefix", "Invoice number prefix"], ["quotePrefix", "Quotation number prefix"], ["stateCode", "State code (Kerala = 32)"],
              ["bankName", "Bank name"], ["accountName", "Account holder name"], ["accountNumber", "Account number"],
              ["ifsc", "IFSC"], ["upiId", "UPI ID for bills"], ["footer", "Thank-you line"],
            ] as [keyof Bill, string][]).map(([k, l]) => (
              <div key={k}><label className="label">{l}</label>
                {k === "defaultTax" ? (
                  <select className="field" value={s.billing.defaultTax} onChange={(e) => setS({ ...s, billing: { ...s.billing, defaultTax: Number(e.target.value) } })}>{[0, 5, 12, 18].map((r) => <option key={r} value={r}>{r}%</option>)}</select>
                ) : (
                  <input className="field" value={String(s.billing[k] ?? "")} onChange={(e) => setS({ ...s, billing: { ...s.billing, [k]: e.target.value } })} />
                )}
              </div>
            ))}
            <div className="md:col-span-3"><label className="label">Business address</label><input className="field" value={s.billing.address} onChange={(e) => setS({ ...s, billing: { ...s.billing, address: e.target.value } })} /></div>
            <div className="md:col-span-3"><label className="label">Default terms &amp; conditions</label><textarea className="field py-2" rows={3} value={s.billing.terms} onChange={(e) => setS({ ...s, billing: { ...s.billing, terms: e.target.value } })} /></div>
          </div>
        </Card>
        <Card className="xl:col-span-2">
          <h2 id="video" className="mb-1 scroll-mt-28 text-2xl text-forest">Homepage background video</h2>
          <p className="mb-4 text-sm text-charcoal-500">Plays silently behind the homepage heading. Upload a new one any time to replace it.</p>
          <VideoUpload current={s.heroVideo || ""} onChange={(url) => { setS({ ...s, heroVideo: url }); setToast({ msg: url ? "Video uploaded — it's now on the homepage" : "Video removed", type: "ok" }); }} />
          <details className="mt-3 text-sm"><summary className="cursor-pointer text-charcoal-500">Or use a video link instead</summary>
            <input className="field mt-2" placeholder="https://…/video.mp4" value={s.heroVideo || ""} onChange={(e) => setS({ ...s, heroVideo: e.target.value.trim() })} />
            <p className="mt-1 text-xs text-charcoal-500">Press “Save” at the top after pasting a link.</p>
          </details>
        </Card>
        <ChangePassword />
      </div>
      <Toast msg={toast.msg} type={toast.type} onClose={() => setToast({ msg: "", type: "ok" })} />
    </>
  );
}
