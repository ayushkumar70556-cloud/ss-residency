"use client";
import ContentManager from "@/components/admin/ContentManager";

export default function ServicesAdmin() {
  return (
    <ContentManager
      api="/api/admin/services"
      title="Services"
      sub="Holiday services shown on the homepage, the Services page and the menu. Add new ones, change photos and text, hide or reorder them."
      noun="service"
      subtitleKey="short"
      viewHref={(slug) => `/services#${slug}`}
      blank={{ slug: "", title: "", short: "", description: "", includes: [], icon: "Sparkles", image: null, dateLabel: "Preferred date", peopleLabel: "People", published: true, order: 0 }}
      fields={[
        { k: "image", label: "Photo", type: "image" },
        { k: "icon", label: "Icon", type: "icon" },
        { k: "short", label: "One-line summary (menu & cards)", type: "text", full: true },
        { k: "description", label: "Description", type: "textarea" },
        { k: "includes", label: "What's included", type: "lines" },
        { k: "dateLabel", label: "Date field label in the request form", type: "text", placeholder: "e.g. Pick-up date" },
        { k: "peopleLabel", label: "People field label", type: "text", placeholder: "e.g. Passengers" },
      ]}
    />
  );
}
