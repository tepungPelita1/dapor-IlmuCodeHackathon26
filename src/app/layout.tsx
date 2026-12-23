import type { Metadata, Viewport } from "next";
import { Gabarito } from "next/font/google";
import { ToastProvider } from "./components/ui/Toast";
import "./globals.css";

const gabarito = Gabarito({
  variable: "--font-gabarito",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Dapor, dapur digital keluarga", template: "%s · Dapor" },
  description:
    "Imbas resit, tahu apa ada di dapur, dapat idea resepi dan kongsi senarai belian dengan seisi keluarga.",
  applicationName: "Dapor",
  manifest: "/manifest.webmanifest",
  icons: { apple: "/icon-192.png" },
  appleWebApp: {
    capable: true,
    title: "Dapor",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ms" className={`${gabarito.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-bg font-sans text-ink">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
