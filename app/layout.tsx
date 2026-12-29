import type { Metadata, Viewport } from "next";
import { PwaRegistrar } from "@/components/pwa/PwaRegistrar";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jovix AI — Real-Time Business Analysis & Workflow Integration",
  description: "Connect business data, detect operational bottlenecks, and get instant executive recommendations to scale your margins.",
  applicationName: "Jovix AI",
  appleWebApp: {
    capable: true,
    title: "Jovix AI",
    statusBarStyle: "default",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#F7F5F0",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full scroll-smooth antialiased">
      <body className="min-h-full flex flex-col bg-[#F7F5F0] text-[#18221E] selection:bg-[#D97706]/20 selection:text-[#18221E]">
        {children}
        <PwaRegistrar />
      </body>
    </html>
  );
}
