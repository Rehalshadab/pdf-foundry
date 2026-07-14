import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Zap,
  Shield,
  Infinity,
  Upload,
  Gauge,
  Ban,
  Code,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Pdfixo pricing plans. Start for free or upgrade to Pro for unlimited tools, larger files, and priority processing.",
};

export default function PricingPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </Link>

      <div className="text-center mb-12">
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">
          Simple, Transparent Pricing
        </h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Start for free with no account required. Upgrade to Pro when you need
          more power.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
        {/* Free Plan */}
        <div className="rounded-2xl border border-border bg-card p-8 flex flex-col">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-5 h-5 text-blue-600" />
            <h2 className="text-xl font-semibold">Free</h2>
          </div>
          <div className="mb-6">
            <span className="text-4xl font-bold">$0</span>
            <span className="text-muted-foreground ml-1">/forever</span>
          </div>
          <p className="text-sm text-muted-foreground mb-6">
            Everything you need for occasional PDF tasks. No account required.
          </p>
          <ul className="space-y-3 mb-8 flex-1">
            {[
              { icon: Shield, text: "10 PDF tools included" },
              { icon: Upload, text: "50 MB max file size" },
              { icon: Gauge, text: "Standard processing speed" },
              { icon: Check, text: "Client-side privacy" },
              { icon: Check, text: "No watermarks on output" },
            ].map((item) => (
              <li key={item.text} className="flex items-start gap-2.5 text-sm">
                <item.icon className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                <span>{item.text}</span>
              </li>
            ))}
          </ul>
          <button className="w-full rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-medium hover:bg-accent transition-colors">
            Get Started Free
          </button>
        </div>

        {/* Pro Plan */}
        <div className="rounded-2xl border-2 border-blue-600 bg-card p-8 flex flex-col relative">
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-blue-600 text-white text-xs font-semibold px-3 py-0.5">
            Most Popular
          </div>
          <div className="flex items-center gap-2 mb-2">
            <Infinity className="w-5 h-5 text-blue-600" />
            <h2 className="text-xl font-semibold">Pro</h2>
          </div>
          <div className="mb-6">
            <span className="text-4xl font-bold">$9.99</span>
            <span className="text-muted-foreground ml-1">/month</span>
          </div>
          <p className="text-sm text-muted-foreground mb-6">
            For power users who need unlimited access and larger file support.
          </p>
          <ul className="space-y-3 mb-8 flex-1">
            {[
              { icon: Check, text: "Unlimited tools" },
              { icon: Check, text: "500 MB max file size" },
              { icon: Check, text: "Priority processing speed" },
              { icon: Check, text: "No ads" },
              { icon: Check, text: "API access" },
              { icon: Check, text: "Everything in Free" },
            ].map((item) => (
              <li key={item.text} className="flex items-start gap-2.5 text-sm">
                <Check className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                <span>{item.text}</span>
              </li>
            ))}
          </ul>
          <button className="w-full rounded-lg bg-blue-600 text-white px-5 py-2.5 text-sm font-medium hover:bg-blue-700 transition-colors">
            Upgrade to Pro
          </button>
        </div>
      </div>

      <p className="text-center text-sm text-muted-foreground mt-10">
        All plans include client-side processing. Your files never leave your
        device.
      </p>
    </div>
  );
}
