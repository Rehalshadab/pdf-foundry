import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Pdfixo - Every PDF Tool You Need | Free, Fast & Secure",
    template: "%s | Pdfixo",
  },
  description:
    "Free online PDF tools. Merge, split, compress, convert, and protect PDFs. No uploads — everything stays private. Fast, secure, and mobile-friendly.",
  keywords: [
    "pdf tools", "merge pdf", "split pdf", "compress pdf", "pdf to word",
    "word to pdf", "jpg to pdf", "pdf to jpg", "rotate pdf", "protect pdf",
    "unlock pdf", "watermark pdf", "ocr pdf", "free pdf editor", "online pdf",
  ],
  openGraph: {
    title: "Pdfixo - Every PDF Tool You Need | Free, Fast & Secure",
    description: "Free online PDF tools. Merge, split, compress, convert, and protect PDFs. No uploads — everything stays private.",
    url: "https://pdftool.sbs",
    siteName: "Pdfixo",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pdfixo - Every PDF Tool You Need",
    description: "Free online PDF tools. Merge, split, compress, convert, and protect PDFs.",
  },
  metadataBase: new URL("https://pdftool.sbs"),
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "Pdfixo",
              url: "https://pdftool.sbs",
              description: "Free online PDF tools: merge, split, compress, convert, protect, and more.",
              applicationCategory: "Utility",
              operatingSystem: "All",
              offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            }),
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-background text-foreground antialiased">
        <ThemeProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
