"use client";
import ContentManager from "@/components/admin/ContentManager";

export default function PackagesAdmin() {
  return (
    <ContentManager
      api="/api/admin/packages"
      title="Tour Packages"
      sub="Packages shown in “Popular Tour Packages” and on the Tour Packages page."
      noun="package"
      subtitleKey="duration"
      viewHref={(slug) => `/tour-packages#${slug}`}
      blank={{ slug: "", title: "", duration: "", region: "", image: null, baked: false, icon: "Map", highlights: [], price: "", priceNote: "per person", published: true, order: 0 }}
      fields={[
        { k: "image", label: "Photo (landscape, 4:3)", type: "image", aspect: "4/3" },
        { k: "baked", label: "This photo already has the title and days written on it", type: "check", help: "Tick this for designed cards (like the Munnar one) so the website doesn't write the title twice." },
        { k: "duration", label: "Duration", type: "text", placeholder: "e.g. 3 Days / 2 Nights" },
        { k: "region", label: "Place / region", type: "text", placeholder: "e.g. Idukki hills" },
        { k: "price", label: "Starting price ₹ (leave empty to show “Price on request”)", type: "text", placeholder: "e.g. 7499" },
        { k: "priceNote", label: "Price is…", type: "text", placeholder: "per person / per couple / per car" },
        { k: "highlights", label: "Highlights", type: "lines" },
        { k: "icon", label: "Icon (shown when there is no photo)", type: "icon" },
      ]}
    />
  );
}
