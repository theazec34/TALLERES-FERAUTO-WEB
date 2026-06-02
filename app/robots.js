import { SITE_CONFIG } from "@/lib/site-config";

export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/"
    },
    sitemap: `${SITE_CONFIG.siteUrl}/sitemap.xml`
  };
}
