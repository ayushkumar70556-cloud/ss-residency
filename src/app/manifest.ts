import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SS Residency Holiday Homes",
    short_name: "SS Residency",
    start_url: "/",
    display: "standalone",
    background_color: "#12382B",
    theme_color: "#12382B",
    icons: [
      { src: "/images/logo-192.png", sizes: "192x192", type: "image/png" },
      { src: "/images/logo-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
