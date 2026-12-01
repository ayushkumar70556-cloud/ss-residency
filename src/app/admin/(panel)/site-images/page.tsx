"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, Plus } from "lucide-react";
import { Card, ErrorBox, Loading, PageTitle, Toast, api } from "@/components/admin/ui";
import ImagePicker, { type Img } from "@/components/admin/ImagePicker";
import VideoUpload from "@/components/admin/VideoUpload";
import { IMAGE_SLOTS, type SiteImages } from "@/config/siteImages";

export default function SiteImagesPage() {
  const [imgs, setImgs] = useState<SiteImages | null>(null);
  const [video, setVideo] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [toast, setToast] = useState({ msg: "", type: "ok" as "ok" | "err" });

  useEffect(() => { api("/api/admin/settings", "GET").then((d) => { setImgs(d.settings.images); setVideo(d.settings.heroVideo || ""); }).catch((e) => setErr(e.message)); }, []);
  const change = (next: SiteImages) => { setImgs(next); setDirty(true); };
  const save = async () => {
    if (!imgs) return;
    setSaving(true);
    try { const d = await api("/api/admin/settings", "PUT", { images: imgs }); setImgs(d.settings.images); setDirty(false); setToast({ msg: "Saved — website updated", type: "ok" }); }
    catch (e) { setToast({ msg: (e as Error).message, type: "err" }); } finally { setSaving(false); }
  };

  if (err) return <ErrorBox msg={err} />;
  if (!imgs) return <Loading />;
  const slides = imgs.heroSlides;
  const setSlides = (s: Img[]) => change({ ...imgs, heroSlides: s });

  return (
    <>
      <PageTitle title="Website Photos & Video" sub="Change any picture on the website. Photos are resized automatically before upload. Room photos are changed in Rooms, gallery photos in Gallery, and service/package photos in their own pages." action={
        <button onClick={save} disabled={!dirty || saving} className="btn-forest !min-h-[44px] disabled:opacity-50">{saving ? "Saving…" : dirty ? "Save changes" : "All saved"}</button>
      } />

      <div className="space-y-6">
        <Card>
          <h2 className="mb-1 font-sans text-lg font-bold">Homepage background video</h2>
          <p className="mb-4 text-sm text-charcoal-500">Plays with cinematic camera effects behind the main heading. If there is no video, the slideshow photos below are shown.</p>
          <div className="max-w-xl"><VideoUpload current={video} onChange={(u) => { setVideo(u); setToast({ msg: u ? "Video uploaded — it's now on the homepage" : "Video removed", type: "ok" }); }} /></div>
        </Card>

        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div><h2 className="font-sans text-lg font-bold">Homepage slideshow</h2><p className="text-sm text-charcoal-500">Wide landscape photos work best (at least 1920 px wide). Up to 8.</p></div>
            {slides.length < 8 && <button onClick={() => setSlides([...slides, { src: "", alt: "" }])} className="inline-flex items-center gap-1 rounded-full border border-charcoal/15 bg-white px-3 py-1.5 text-sm font-semibold"><Plus className="h-4 w-4" /> Add slide</button>}
          </div>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {slides.map((s, i) => (
              <div key={i}>
                <div className="mb-1.5 flex items-center justify-between text-sm font-semibold">Slide {i + 1}
                  <span>
                    <button onClick={() => { const a = [...slides]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; setSlides(a); }} disabled={i === 0} className="rounded p-1 disabled:opacity-30" aria-label="Move earlier"><ArrowUp className="h-4 w-4" /></button>
                    <button onClick={() => { const a = [...slides]; [a[i + 1], a[i]] = [a[i], a[i + 1]]; setSlides(a); }} disabled={i === slides.length - 1} className="rounded p-1 disabled:opacity-30" aria-label="Move later"><ArrowDown className="h-4 w-4" /></button>
                  </span>
                </div>
                <ImagePicker value={s.src ? s : null} onChange={(v) => setSlides(v ? slides.map((x, j) => (j === i ? v : x)) : slides.filter((_, j) => j !== i))} aspect="16/9" allowRemove={slides.length > 1} />
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 font-sans text-lg font-bold">Section & page photos</h2>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {IMAGE_SLOTS.map((slot) => (
              <ImagePicker key={slot.key} label={slot.label} value={imgs[slot.key]} def={slot.def} onChange={(v) => v && change({ ...imgs, [slot.key]: v })} aspect={slot.key === "aboutSecond" ? "4/5" : "16/9"} />
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="mb-2 font-sans text-lg font-bold">Other photos</h2>
          <div className="flex flex-wrap gap-2 text-sm">
            {[["Rooms", "/admin/accommodations"], ["Gallery", "/admin/gallery"], ["Services", "/admin/services"], ["Tour Packages", "/admin/packages"], ["Reviews", "/admin/reviews"]].map(([l, h]) => <Link key={h} href={h} className="rounded-full border border-charcoal/15 bg-white px-4 py-2 font-semibold">{l} →</Link>)}
          </div>
        </Card>
      </div>
      {dirty && <div className="fixed inset-x-0 bottom-0 z-40 flex justify-center p-3 lg:pl-64"><button onClick={save} disabled={saving} className="btn-forest shadow-2xl">{saving ? "Saving…" : "Save photo changes"}</button></div>}
      <Toast msg={toast.msg} type={toast.type} onClose={() => setToast({ msg: "", type: "ok" })} />
    </>
  );
}
