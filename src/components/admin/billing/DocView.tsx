/* eslint-disable @next/next/no-img-element */
import { type Biz, type Doc, fdate, inr, inWords, totals } from "./shared";

/** A4 quotation / invoice — screen preview and print are the same layout. */
export default function DocView({ doc, biz }: { doc: Doc; biz: Biz }) {
  const t = totals(doc.items, doc.discount, doc.paid);
  const isQuote = doc.kind === "quote";
  const title = isQuote ? "QUOTATION" : biz.gstin ? "TAX INVOICE" : "INVOICE";
  const split = !doc.interState; // same state → CGST + SGST, else IGST
  const hasBank = biz.accountNumber || biz.upiId;
  const cell = "border border-[#d9cfb8] px-2 py-1.5";

  return (
    <div className="print-area mx-auto w-full max-w-[820px] bg-white text-[12.5px] leading-snug text-[#1d2a22] shadow-xl print:shadow-none">
      <div className="p-6 sm:p-8">
        {/* letterhead */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#12382B] pb-4">
          <div className="flex items-center gap-3">
            <img src="/images/logo-512.webp" alt="" width={64} height={64} className="h-16 w-16 rounded-full" />
            <div>
              <p className="font-serif text-2xl font-semibold leading-none text-[#12382B]">{biz.businessName}</p>
              <p className="mt-1 max-w-[320px] whitespace-pre-line text-[11.5px] text-[#4a504c]">{biz.address}</p>
              <p className="text-[11.5px] text-[#4a504c]">{[biz.phone, biz.email].filter(Boolean).join(" · ")}</p>
              {biz.gstin && <p className="text-[11.5px] font-semibold">GSTIN: {biz.gstin}</p>}
            </div>
          </div>
          <div className="text-right">
            <p className="text-xl font-extrabold tracking-[0.12em] text-[#8a6a2f]">{title}</p>
            <table className="ml-auto mt-1 text-[12px]">
              <tbody>
                <tr><td className="pr-3 text-[#5a615d]">{isQuote ? "Quote No." : "Invoice No."}</td><td className="font-bold">{doc.number}</td></tr>
                <tr><td className="pr-3 text-[#5a615d]">Date</td><td>{fdate(doc.date)}</td></tr>
                {doc.dueDate && <tr><td className="pr-3 text-[#5a615d]">{isQuote ? "Valid until" : "Due date"}</td><td>{fdate(doc.dueDate)}</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        {/* customer */}
        <div className="mt-4 rounded-md bg-[#f7f2e6] p-3">
          <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#8a6a2f]">{isQuote ? "Quotation for" : "Bill to"}</p>
          <p className="text-[14px] font-bold">{doc.customer.name}</p>
          {doc.customer.address && <p className="whitespace-pre-line">{doc.customer.address}</p>}
          <p>{[doc.customer.phone, doc.customer.email].filter(Boolean).join(" · ")}</p>
          {doc.customer.gstin && <p className="font-semibold">GSTIN: {doc.customer.gstin}</p>}
        </div>

        {/* items */}
        <table className="mt-4 w-full border-collapse text-left">
          <thead className="bg-[#12382B] text-white">
            <tr>
              <th className="px-2 py-2 text-center">#</th><th className="px-2 py-2">Description</th><th className="px-2 py-2">SAC</th>
              <th className="px-2 py-2 text-right">Qty</th><th className="px-2 py-2 text-right">Rate</th><th className="px-2 py-2 text-right">Tax</th><th className="px-2 py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {doc.items.map((i, n) => (
              <tr key={n} className="even:bg-[#fbf8f1]">
                <td className={`${cell} text-center`}>{n + 1}</td>
                <td className={cell}>{i.description}</td>
                <td className={cell}>{i.sac || ""}</td>
                <td className={`${cell} text-right`}>{i.qty}{i.unit ? ` ${i.unit}` : ""}</td>
                <td className={`${cell} text-right`}>{inr(i.rate)}</td>
                <td className={`${cell} text-right`}>{i.taxPercent ? `${i.taxPercent}%` : "—"}</td>
                <td className={`${cell} text-right font-semibold`}>{inr(i.qty * i.rate)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* totals */}
        <div className="mt-3 flex flex-col-reverse gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-[380px] text-[12px]">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#8a6a2f]">Amount in words</p>
            <p className="font-semibold">{inWords(t.total)}</p>
            {doc.notes && <p className="mt-3 whitespace-pre-line"><b>Notes:</b> {doc.notes}</p>}
          </div>
          <table className="ml-auto min-w-[260px] text-[12.5px]">
            <tbody>
              <tr><td className="py-0.5 pr-6 text-[#5a615d]">Sub-total</td><td className="text-right">{inr(t.gross)}</td></tr>
              {t.disc > 0 && <tr><td className="py-0.5 pr-6 text-[#5a615d]">Discount</td><td className="text-right">− {inr(t.disc)}</td></tr>}
              {t.byRate.map(([rate, v]) =>
                split ? (
                  <tr key={rate}><td className="py-0.5 pr-6 text-[#5a615d]">CGST {rate / 2}% + SGST {rate / 2}%</td><td className="text-right">{inr(v.tax / 2)} + {inr(v.tax / 2)}</td></tr>
                ) : (
                  <tr key={rate}><td className="py-0.5 pr-6 text-[#5a615d]">IGST {rate}%</td><td className="text-right">{inr(v.tax)}</td></tr>
                )
              )}
              <tr className="border-t-2 border-[#12382B]"><td className="pt-1.5 pr-6 text-[14px] font-extrabold">Total</td><td className="pt-1.5 text-right text-[14px] font-extrabold">{inr(t.total)}</td></tr>
              {!isQuote && doc.paid > 0 && <tr><td className="py-0.5 pr-6 text-[#5a615d]">Paid</td><td className="text-right text-emerald-700">− {inr(doc.paid)}</td></tr>}
              {!isQuote && <tr><td className="py-0.5 pr-6 font-bold">Balance due</td><td className="text-right font-bold">{inr(t.balance)}</td></tr>}
            </tbody>
          </table>
        </div>

        {/* payments history on invoice */}
        {!isQuote && doc.payments?.length > 0 && (
          <div className="mt-4">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#8a6a2f]">Payments received</p>
            <table className="mt-1 w-full text-[11.5px]">
              <tbody>{doc.payments.map((p) => <tr key={p._id} className="border-b border-[#eee4cf]"><td className="py-1">{fdate(p.date)}</td><td>{p.method}{p.ref ? ` · ${p.ref}` : ""}</td><td className="text-right">{inr(p.amount)}</td></tr>)}</tbody>
            </table>
          </div>
        )}

        {/* bank + terms + sign */}
        <div className="mt-5 grid gap-4 border-t border-[#d9cfb8] pt-4 sm:grid-cols-2">
          <div className="text-[11.5px]">
            {hasBank && (
              <>
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#8a6a2f]">Payment details</p>
                {biz.accountNumber && <p>{biz.accountName && <>{biz.accountName}<br /></>}{biz.bankName} · A/c {biz.accountNumber}{biz.ifsc ? ` · IFSC ${biz.ifsc}` : ""}</p>}
                {biz.upiId && <p>UPI: <b>{biz.upiId}</b></p>}
              </>
            )}
            {(doc.terms || biz.terms) && (
              <>
                <p className="mt-2 text-[10.5px] font-bold uppercase tracking-wider text-[#8a6a2f]">Terms &amp; conditions</p>
                <p className="whitespace-pre-line text-[#4a504c]">{doc.terms || biz.terms}</p>
              </>
            )}
          </div>
          <div className="flex flex-col items-end justify-end text-right text-[11.5px]">
            <div className="h-12" />
            <p className="border-t border-[#1d2a22] px-6 pt-1">For {biz.businessName}<br /><span className="text-[#5a615d]">Authorised signatory</span></p>
          </div>
        </div>
        {biz.footer && <p className="mt-5 text-center font-serif text-[14px] italic text-[#8a6a2f]">{biz.footer}</p>}
        {isQuote && <p className="mt-1 text-center text-[10.5px] text-[#7a807c]">This is a quotation, not a bill. Prices are subject to availability on the confirmed dates.</p>}
        <p className="mt-1 text-center text-[10px] text-[#9aa09c]">Computer-generated document.</p>
      </div>
    </div>
  );
}
