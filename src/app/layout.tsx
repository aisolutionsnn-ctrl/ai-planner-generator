import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI Planer Generator | Kreiraj personalizovane planere",
  description:
    "Kreiraj personalizovane dnevne, nedeljne i mesečne planere uz pomoć veštačke inteligencije. Organizuj svoj život, postavi ciljeve i povećaj produktivnost.",
  keywords: [
    "AI planer",
    "generator planera",
    "dnevni planer",
    "nedeljni planer",
    "mesečni planer",
    "produktivnost",
    "organizacija",
    "ciljevi",
    "Srbija",
    "AI planner",
    "planner generator",
    "daily planner",
    "weekly planner",
    "monthly planner",
  ],
  authors: [{ name: "AI Planer Generator" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "AI Planer Generator | Kreiraj personalizovane planere",
    description:
      "Kreiraj personalizovane dnevne, nedeljne i mesečne planere uz pomoć veštačke inteligencije.",
    type: "website",
    locale: "sr_RS",
    siteName: "AI Planer Generator",
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Planer Generator | Kreiraj personalizovane planere",
    description:
      "Kreiraj personalizovane planere uz pomoć veštačke inteligencije.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

// JSON-LD structured data for SEO
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "AI Planer Generator",
  description: "Kreiraj personalizovane dnevne, nedeljne i mesečne planere uz pomoć veštačke inteligencije.",
  applicationCategory: "ProductivityApplication",
  operatingSystem: "Web",
  offers: {
    "@type": "AggregateOffer",
    priceCurrency: "RSD",
    lowPrice: "499",
    highPrice: "1799",
    offerCount: "4",
  },
  featureList: [
    "AI generacija planera",
    "Dnevni planer",
    "Nedeljni planer",
    "Mesečni planer",
    "PDF download",
    "Personalizovani sadržaj",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sr" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
