import "./globals.css";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata = {
  metadataBase: new URL(SITE_CONFIG.siteUrl),
  title: "FlowPilot | Customer operations, in motion",
  description:
    "A portfolio implementation for capturing, prioritizing, and routing customer inquiries.",
  alternates: {
    canonical: "/"
  },
  openGraph: {
    title: "FlowPilot",
    description: "A focused customer operations workflow portfolio project.",
    url: SITE_CONFIG.siteUrl,
    siteName: "FlowPilot",
    locale: "en_US",
    type: "website"
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
