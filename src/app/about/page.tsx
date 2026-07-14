import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Shield, Zap, Smartphone, Layers } from "lucide-react";

export const metadata: Metadata = {
  title: "About Pdfixo",
  description:
    "Learn about Pdfixo — a free, private, and secure online PDF tool platform with 15+ tools for merging, splitting, compressing, and converting PDFs.",
};

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </Link>

      <h1 className="text-3xl sm:text-4xl font-bold mb-4">About Pdfixo</h1>
      <p className="text-muted-foreground text-lg leading-relaxed mb-10">
        Pdfixo is a free online PDF tool platform designed to make working with
        PDF documents effortless. Our mission is to provide powerful,
        easy-to-use PDF tools that are accessible, free, and private for
        everyone.
      </p>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold mb-6">What We Offer</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {[
            {
              icon: Layers,
              title: "15+ Powerful Tools",
              desc: "Merge, split, compress, convert, rotate, protect, watermark, and more — everything you need in one place.",
            },
            {
              icon: Shield,
              title: "Client-Side Processing",
              desc: "All file processing happens directly in your browser. Your files never leave your device.",
            },
            {
              icon: Zap,
              title: "No Uploads Required",
              desc: "Skip the upload wait. Process PDFs instantly with cutting-edge client-side technology.",
            },
            {
              icon: Smartphone,
              title: "Mobile-Friendly",
              desc: "Fully responsive and works seamlessly on desktop, tablet, and mobile devices.",
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-border bg-card p-5"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center mb-3">
                <feature.icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold mb-1">{feature.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mb-4">Our Vision</h2>
        <p className="text-muted-foreground leading-relaxed mb-4">
          We believe everyone deserves access to reliable PDF tools without
          sacrificing privacy or paying expensive subscription fees. Pdfixo was
          built on the principle that your documents are yours — they should
          never be uploaded to a third-party server just to merge a couple of
          pages or compress a file.
        </p>
        <p className="text-muted-foreground leading-relaxed">
          Our small team is dedicated to building fast, secure, and intuitive
          tools that work for students, professionals, and anyone who handles
          PDFs on a daily basis. We are constantly adding new tools and
          improving existing ones based on user feedback.
        </p>
      </section>
    </div>
  );
}
