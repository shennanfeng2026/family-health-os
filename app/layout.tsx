import type { Metadata } from "next";
import type { Viewport } from "next";
import "./globals.css";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";

export const metadata: Metadata = {
  title: "Family Life OS",
  description: "本地优先的家庭生活操作系统",
  applicationName: "Family Life OS",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Family Life OS",
    statusBarStyle: "default"
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg"
  }
};

export const viewport: Viewport = {
  themeColor: "#236d68",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>
        <div className="min-h-screen md:grid md:grid-cols-[300px_1fr]">
          <AppSidebar />
          <div className="min-w-0 pb-20 md:pb-0">
            <main className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 lg:px-8">{children}</main>
          </div>
          <MobileNav />
        </div>
      </body>
    </html>
  );
}
