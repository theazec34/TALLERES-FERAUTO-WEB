import "./globals.css";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata = {
  metadataBase: new URL(SITE_CONFIG.siteUrl),
  title: "Talleres Ferauto Castuera | Taller mecánico",
  description:
    "Talleres Ferauto Castuera: mecánica general, diagnosis, mantenimiento, frenos y neumáticos. Solicita presupuesto y reserva por WhatsApp.",
  alternates: {
    canonical: "/"
  },
  openGraph: {
    title: "Talleres Ferauto Castuera",
    description:
      "Servicio mecánico profesional con presupuesto claro y reserva por WhatsApp.",
    url: SITE_CONFIG.siteUrl,
    siteName: "Talleres Ferauto Castuera",
    locale: "es_ES",
    type: "website"
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
