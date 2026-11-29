import type { Metadata, Viewport } from "next";
import "./compiled.css";
import { DairyProvider } from "@/context/DairyContext";
import WhatsAppFloatingButton from "@/components/common/WhatsAppFloatingButton";

export const viewport: Viewport = {
  themeColor: "#15803d",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  title: "MA Dairy Farms | Fresh Milk Delivery & Farm ERP",
  description: "Farm-fresh Desi Gir Cow A2 Milk, Murrah Buffalo Milk, Bilona Ghee and Paneer. Instant 35-min delivery, morning schedules, daily subscriptions & farm management.",
  icons: {
    icon: "/images/ma-logo.png",
    shortcut: "/images/ma-logo.png",
    apple: "/images/ma-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#f4f6f3] text-gray-900 font-sans relative">
        <DairyProvider>
          {children}
          <WhatsAppFloatingButton phoneNumber="8985938548" />
        </DairyProvider>
      </body>
    </html>
  );
}
