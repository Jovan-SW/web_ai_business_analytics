import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Jovix AI — Business Analytics",
    short_name: "Jovix AI",
    description:
      "Connect business data, detect operational bottlenecks, and get instant executive recommendations to scale your margins.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    background_color: "#F7F5F0",
    theme_color: "#F7F5F0",
    lang: "en",
    dir: "ltr",
    categories: ["business", "finance", "productivity"],
    prefer_related_applications: false,
    launch_handler: {
      client_mode: ["focus-existing", "auto"],
    },
    icons: [
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/icon-maskable-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
