import type { Metadata, Viewport } from "next";
import { profile } from "@/features/profile/data/profile";
import "./globals.css";

export const metadata: Metadata = {
  title: `${profile.shortName} — Desarrollador de software`,
  description:
    "Portfolio de Jesús Fernando Carvajal Anacona. Desarrollo de software, productos web y experiencias interactivas.",
  openGraph: {
    title: `${profile.shortName} — Desarrollador de software`,
    description:
      "Un recorrido entre sistemas, productos digitales y experiencias interactivas.",
    type: "website",
    locale: "es_CO",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a1220",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
