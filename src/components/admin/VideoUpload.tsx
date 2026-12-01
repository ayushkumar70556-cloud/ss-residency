"use client";
import { useState } from "react";
import { Film, Trash2, UploadCloud } from "lucide-react";

/** Upload / replace / remove the homepage background video from the admin panel. */
export default function VideoUpload({ current, onChange }: { current: string; onChange: (url: string) => void }) {
  const [pct, setPct] = useState<number | null>(null);
  const [err, setErr] = useState("");

  const upload = async (file?: File) => {
    setErr("");
    if (!file) return;
    if (!["video/mp4", "video/webm"].includes(file.type)) return setErr("Please choose an MP4 or WebM video.");
    if (file.size > 60 * 1024 * 1024) return setErr("This video is larger than 60 MB. Use a shorter clip (20–30 seconds) or a 720p/1080p version.");
    try {
      setPct(0);
      const r = await fetch("/api/admin/video", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: file.name, type: file.type, size: file.size }) });
      const s = await r.json();
      if (!r.ok) throw new Error(s.error || "Could not start the upload");
      for (let n = 0; n < s.chunks; n++) {
        const piece = file.slice(n * s.chunkSize, Math.min(file.size, (n + 1) * s.chunkSize));
        let ok = false;
        for (let attempt = 0; attempt < 3 && !ok; attempt++) {
          const c = await fetch(`/api/admin/video/${s.id}/chunk?n=${n}`, { method: "PUT", headers: { "Content-Type": "application/octet-stream" }, body: piece });
          ok = c.ok;
        }
        if (!ok) throw new Error("Upload stopped — check your internet and try again.");
        setPct(Math.round(((n + 1) / s.chunks) * 100));
      }
      const f = await fetch(`/api/admin/video/${s.id}/finish`, { method: "POST" });
      const d = await f.json();
      if (!f.ok) throw new Error(d.error || "Could not finish the upload");
      onChange(d.url);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setPct(null);
    }
  };

  const remove = async () => {
    if (!confirm("Remove the homepage video? The photo slideshow will show instead.")) return;
    const id = current.match(/\/api\/video\/([a-f0-9]{24})/)?.[1] || "none";
    const r = await fetch(`/api/admin/video/${id}/finish`, { method: "DELETE" });
    if (r.ok) onChange("");
  };

  return (
    <div className="space-y-3">
      {current ? (
        <div className="overflow-hidden rounded-xl border border-charcoal/10 bg-black">
          <video src={current} muted loop autoPlay playsInline className="aspect-video w-full object-cover" />
        </div>
      ) : (
        <div className="grid aspect-video place-items-center rounded-xl border border-dashed border-charcoal/25 bg-white text-center text-sm text-charcoal-500"><div><Film className="mx-auto mb-2 h-8 w-8" />No video yet — the homepage shows the photo slideshow.</div></div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <label className={`inline-flex cursor-pointer items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-ivory ${pct !== null ? "pointer-events-none opacity-60" : ""}`}>
          <UploadCloud className="h-4 w-4" /> {current ? "Change video" : "Upload video"}
          <input type="file" accept="video/mp4,video/webm" hidden onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        {current && pct === null && <button type="button" onClick={remove} className="inline-flex items-center gap-1 rounded-full px-4 py-2.5 text-sm text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" /> Remove</button>}
        {pct !== null && <span className="text-sm font-semibold">Uploading… {pct}%</span>}
      </div>
      {pct !== null && <div className="h-2 overflow-hidden rounded-full bg-charcoal/10"><div className="h-full bg-forest transition-all" style={{ width: `${pct}%` }} /></div>}
      {err && <p className="text-sm font-semibold text-red-700">{err}</p>}
      <p className="text-xs text-charcoal-500">MP4, 20–30 seconds, up to 60 MB (smaller loads faster on phones). It plays silently on repeat. The new video shows on the website right after upload.</p>
    </div>
  );
}
