import type { Metadata } from "next";
import ContactForm from "./ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with the Pdfixo team. Send us a message for support, feedback, or partnership inquiries.",
};

export default function ContactPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">Contact Us</h1>
      <p className="text-muted-foreground text-lg leading-relaxed mb-10">
        Have a question, suggestion, or need help? We&apos;d love to hear from you.
      </p>
      <ContactForm />
    </div>
  );
}
