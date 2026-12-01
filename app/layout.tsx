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
  title: {
    default: "MA Dairy Farms | Pure Desi Gir Cow A2 Milk & Buffalo Milk Delivery",
    template: "%s | MA Dairy Farms",
  },
  description:
    "Order 100% pure, unadulterated Desi Gir Cow A2 Milk, Murrah Buffalo Milk, Vedic Bilona Ghee, Soft Malai Paneer & Matka Curd directly from MA Dairy Farms. Instant 35-min express & 6:00 AM doorstep delivery.",
  keywords: [
    "MA Dairy Farms",
    "Gir Cow A2 Milk",
    "Murrah Buffalo Milk",
    "Pure Desi Milk Delivery",
    "Vedic Bilona Ghee",
    "Fresh Malai Paneer",
    "Matka Curd",
    "Daily Milk Subscription",
    "Farm Fresh Milk Hyderabad",
  ],
  openGraph: {
    title: "MA Dairy Farms | Pure Desi Gir Cow A2 & Buffalo Milk",
    description:
      "Chilled at 4°C within 15 minutes of milking. Zero adulteration. 250ml to 3 Litres doorstep delivery & daily subscriptions.",
    type: "website",
    siteName: "MA Dairy Farms",
    locale: "en_IN",
    images: [
      {
        url: "/images/ma-logo.png",
        width: 512,
        height: 512,
        alt: "MA Dairy Farms Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MA Dairy Farms | Farm-Fresh A2 Milk & Dairy Delivery",
    description:
      "100% pure Desi Gir Cow A2 Milk & Murrah Buffalo Milk delivered fresh to your doorstep.",
    images: ["/images/ma-logo.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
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
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "MA Dairy Farms",
    description:
      "Farm-fresh Desi Gir Cow A2 Milk, Murrah Buffalo Milk, Vedic Bilona Ghee, Malai Paneer & Matka Curd with 35-minute express and daily morning doorstep delivery.",
    telephone: "+91-8985938548",
    priceRange: "₹₹",
    openingHours: "Mo-Su 04:30-22:00",
    image: "/images/ma-logo.png",
    servesCuisine: "Dairy, A2 Milk, Bilona Ghee, Fresh Paneer",
  };

  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#f4f6f3] text-gray-900 font-sans relative">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <DairyProvider>
          {children}
          <WhatsAppFloatingButton phoneNumber="8985938548" />
        </DairyProvider>
      </body>
    </html>
  );
}
