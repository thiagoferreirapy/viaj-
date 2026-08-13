import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#14213d",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://viajo.com.br"),
  title: "VIAJÔ — Passagens rodoviárias",
  description: "Encontre sua rota, escolha seu assento e viaje com tranquilidade.",
  icons: { icon: "/favicon.svg" },
  openGraph: {
    title: "VIAJÔ — Viaje com conforto",
    description: "A gente cuida do caminho.",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
    locale: "pt_BR",
    type: "website",
  },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body className={`${geist.className} ${geist.variable}`}>{children}</body></html>;
}
