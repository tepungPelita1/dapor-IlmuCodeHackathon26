import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Dapor — Dapur digital keluarga",
  description:
    "Inventori auto dari resit, cadangan resepi ikut barang yang ada, senarai belian disinkronkan dalam masa nyata.",
  applicationName: "Dapor",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Dapor",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#F3F6F4",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ms" className={`${jakarta.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-bg font-sans text-ink">
        {children}
      </body>
    </html>
  );
}
