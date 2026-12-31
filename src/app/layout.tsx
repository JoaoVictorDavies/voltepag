import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { VoltePagProvider } from "@/context/VoltePagContext";
import { PwaRegistrar } from "@/components/pwa/PwaRegistrar";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "VoltePag! | Gestão financeira e operacional multi-CNPJ",
    template: "%s | VoltePag!",
  },
  description:
    "Conecte operações, gerencie equipes e compartilhe acessos contábeis por CNPJ no ecossistema Volte.",
  metadataBase: new URL("https://voltepag.com.br"),
  applicationName: "VoltePag!",
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "VoltePag!",
    title: "VoltePag! | Gestão financeira e operacional multi-CNPJ",
    description:
      "Conecte operações, gerencie equipes e compartilhe acessos contábeis por CNPJ no ecossistema Volte.",
  },
  twitter: {
    card: "summary_large_image",
    title: "VoltePag! | Gestão financeira e operacional multi-CNPJ",
    description:
      "Conecte operações, gerencie equipes e compartilhe acessos contábeis por CNPJ no ecossistema Volte.",
  },
  appleWebApp: {
    capable: true,
    title: "VoltePag!",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icons/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
};

export const viewport: Viewport = {
  themeColor: "#00B95C",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <VoltePagProvider>
          <PwaRegistrar />
          {children}
        </VoltePagProvider>
      </body>
    </html>
  );
}
