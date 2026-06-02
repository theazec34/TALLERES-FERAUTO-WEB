import { SITE_CONFIG } from "@/lib/site-config";

export default function sitemap() {
  return [
    {
      url: SITE_CONFIG.siteUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1
    }
  ];
}
