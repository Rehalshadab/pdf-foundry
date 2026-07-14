import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Pdfixo privacy policy. Learn how we protect your data — files are processed client-side and never leave your device.",
};

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </Link>

      <h1 className="text-3xl sm:text-4xl font-bold mb-2">Privacy Policy</h1>
      <p className="text-sm text-muted-foreground mb-10">
        Last updated: July 14, 2026
      </p>

      <div className="prose prose-gray dark:prose-invert max-w-none text-muted-foreground leading-relaxed space-y-8 text-sm">
        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">
            Overview
          </h2>
          <p>
            Pdfixo is committed to protecting your privacy. This Privacy Policy
            explains how we handle information when you use our website and
            tools. Because our tools process files entirely within your browser,
            your privacy is built into the core of how Pdfixo works.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">
            File Processing &amp; Storage
          </h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong className="text-foreground">Files never leave your device.</strong>{" "}
              All PDF processing is performed locally in your web browser using
              client-side JavaScript and WebAssembly. No file data is transmitted
              to our servers or any third-party servers.
            </li>
            <li>
              <strong className="text-foreground">No permanent data storage.</strong>{" "}
              We do not store, log, or retain any content from the files you
              process with our tools.
            </li>
            <li>
              <strong className="text-foreground">Automatic deletion.</strong>{" "}
              Any temporary data created in your browser during processing is
              automatically deleted after 1 hour or when you close the tab,
              whichever comes first.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">
            Cookies
          </h2>
          <p>
            We use minimal cookies solely to remember your preferences, such as
            your dark mode setting and language choice. We do not use advertising
            cookies or cookies that track you across other websites.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">
            Analytics
          </h2>
          <p>
            We use privacy-focused analytics to collect anonymous page view
            data, such as which pages are visited and general geographic region.
            This data is aggregated and cannot be used to identify individual
            users. No personal information or file content is ever included in
            analytics data.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">
            Third-Party Services
          </h2>
          <p>
            Pdfixo does not share your information with third parties. Since
            files are processed entirely on your device, there are no third-party
            file processing services involved.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">
            Changes to This Policy
          </h2>
          <p>
            We may update this Privacy Policy from time to time. Changes will be
            posted on this page with an updated revision date. We encourage you
            to review this policy periodically.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">
            Contact
          </h2>
          <p>
            If you have questions about this Privacy Policy, please contact us
            at{" "}
            <a
              href="mailto:support@pdfixo.com"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              support@pdfixo.com
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
