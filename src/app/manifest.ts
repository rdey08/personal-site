import type { MetadataRoute } from "next";
import { SITE_DESCRIPTION } from "@/lib/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Rupak Dey",
    short_name: "Rupak Dey",
    // The sitewide description, prefixed with the name since an installed
    // app has no surrounding page to say whose it is.
    description: `Rupak Dey: ${SITE_DESCRIPTION.charAt(0).toLowerCase()}${SITE_DESCRIPTION.slice(1)}`,
    start_url: "/",
    display: "browser",
    background_color: "#fbfaf7",
    theme_color: "#b4552d",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
