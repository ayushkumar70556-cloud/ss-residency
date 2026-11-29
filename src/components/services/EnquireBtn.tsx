"use client";
import Arrow from "../ui/Arrow";
import { chooseService } from "./ServiceEnquiry";

export default function EnquireBtn({ slug, label = "Enquire about this", note }: { slug: string; label?: string; note?: string }) {
  return (
    <button type="button" className="btn dark" onClick={() => { if (note) sessionStorage.setItem("ssr_service_note", note); chooseService(slug); }}>
      {label} <Arrow />
    </button>
  );
}
