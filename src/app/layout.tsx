import type { Metadata, Viewport } from "next";
import { Fraunces, Sora, Caveat } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import ImmersiveMode from "@/components/app/ImmersiveMode";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  display: "swap",
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "FAREWELL — Ada yang Tinggal, Meski Kita Pulang",
  description:
    "Enam dunia kenangan berisi surat, foto, dan lagu untuk orang-orang yang membuat perjalanan magang terasa seperti rumah.",
  icons: {
    icon: "/farewell/media/diskominfo-logo-full.png",
    shortcut: "/farewell/media/diskominfo-logo-full.png",
    apple: "/farewell/media/diskominfo-logo-full.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#141019",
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
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${fraunces.variable} ${sora.variable} ${caveat.variable} antialiased bg-background text-foreground`}
      >
        {/* Mode imersif: layar penuh otomatis + landscape otomatis di ponsel */}
        <ImmersiveMode />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
