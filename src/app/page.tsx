"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "react-dropzone";
import {
  Upload, CloudUpload, Zap, Shield, Smartphone, ArrowRight,
  Layers, Scissors, Minimize2, FileText, FileOutput, Image, ImageIcon,
  Table, Presentation, RotateCw, Unlock, Lock, Stamp, GripVertical, ScanText,
} from "lucide-react";
import { tools } from "@/lib/tools-config";
import { formatFileSize } from "@/lib/utils";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Layers, Scissors, Minimize2, FileText, FileOutput, Image, ImageIcon,
  Table, Presentation, RotateCw, Unlock, Lock, Stamp, GripVertical, ScanText,
};

export default function Home() {
  const router = useRouter();
  const [uploadTarget, setUploadTarget] = useState<string | null>(null);

  const onDrop = (accepted: File[]) => {
    if (accepted.length > 0 && uploadTarget) {
      const ev = new CustomEvent("global-upload", { detail: { files: accepted, target: uploadTarget } });
      window.dispatchEvent(ev);
      router.push(`/tools/${uploadTarget}`);
    }
  };

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    multiple: true,
    noClick: true,
    noKeyboard: true,
  });

  const handleToolClick = (slug: string) => {
    setUploadTarget(slug);
    setTimeout(() => open(), 50);
  };

  return (
    <div {...getRootProps()} className="relative">
      <input {...getInputProps()} />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV3ZW5vZCI+PGcgZmlsbD0iI2ZmZiIgZmlsbC1vcGFjaXR5PSIwLjA1Ij48cGF0aCBkPSJNMzYgMzRoLTJ2LTRoMnYtMmgtNHY2aDJ2Mmgydi0yek0yNCAyNGgtMnYyaDJ2LTJ6bTEyIDBoLTJ2Mmgydi0yeiIvPjwvZz48L2c+PC9zdmc+')] opacity-30" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 text-center relative">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            <Zap className="w-4 h-4" /> 100% Free &amp; Private
          </div>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold leading-tight max-w-4xl mx-auto">
            Every PDF Tool You Need – Free, Fast &amp; Secure
          </h1>
          <p className="text-lg sm:text-xl text-blue-100 mt-6 max-w-2xl mx-auto leading-relaxed">
            Merge, split, compress, convert, and protect PDFs. No uploads to servers — everything stays on your device.
          </p>
          <div className="flex flex-wrap justify-center gap-4 mt-8">
            <div className="flex items-center gap-2 text-sm text-blue-100">
              <Shield className="w-4 h-4" /> Private &amp; Secure
            </div>
            <div className="flex items-center gap-2 text-sm text-blue-100">
              <Zap className="w-4 h-4" /> Instant Processing
            </div>
            <div className="flex items-center gap-2 text-sm text-blue-100">
              <Smartphone className="w-4 h-4" /> Works on All Devices
            </div>
          </div>
        </div>
      </section>

      {/* Drag & Drop area */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 -mt-8 relative z-10">
        <div
          className={`bg-white dark:bg-gray-900 rounded-2xl shadow-xl border-2 border-dashed p-10 sm:p-14 text-center cursor-pointer transition-all ${
            isDragActive ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30 scale-[1.02]" : "border-gray-200 dark:border-gray-700 hover:border-blue-300"
          }`}
          onClick={() => { setUploadTarget("merge-pdf"); setTimeout(() => open(), 50); }}
        >
          <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center mx-auto mb-4">
            {isDragActive ? <CloudUpload className="w-8 h-8" /> : <Upload className="w-8 h-8" />}
          </div>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            {isDragActive ? "Drop your PDF here" : "Drag & drop a PDF to get started"}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Or click to browse &middot; Max {formatFileSize(50 * 1024 * 1024)}
          </p>
        </div>
      </section>

      {/* Tools Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
            All the PDF Tools You Need
          </h2>
          <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
            Powerful, free, and easy-to-use tools for all your PDF needs
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {tools.map((tool, i) => {
            const Icon = iconMap[tool.icon] || FileText;
            return (
              <button
                key={tool.slug}
                onClick={() => handleToolClick(tool.slug)}
                className="tool-card bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-5 text-left group"
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <div className={`w-11 h-11 rounded-xl ${tool.color} text-white flex items-center justify-center mb-3`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {tool.name}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{tool.description}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 dark:bg-gray-900/50 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold">Why Choose Pdfixo?</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Shield, title: "100% Private", desc: "Files are processed in your browser. Nothing is uploaded to any server." },
              { icon: Zap, title: "Lightning Fast", desc: "Process PDFs instantly with client-side technology. No waiting for uploads." },
              { icon: Smartphone, title: "Works Everywhere", desc: "Fully responsive on Android, iPhone, tablet, and desktop." },
            ].map((f, i) => (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700">
                <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center mb-4">
                  <f.icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SEO Content */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
        <h2 className="text-2xl font-bold mb-6">About Pdfixo</h2>
        <div className="prose prose-gray dark:prose-invert max-w-none text-muted-foreground leading-relaxed space-y-4 text-sm">
          <p>
            Pdfixo is a free online PDF tool that helps you merge PDFs, split documents, compress file sizes,
            convert between PDF and other formats, add watermarks, protect files with passwords, and much more.
          </p>
          <p>
            Unlike other PDF tools, Pdfixo processes everything directly in your browser using cutting-edge
            WebAssembly technology. Your files never leave your device, ensuring complete privacy and security.
          </p>
          <p>
            Whether you need to merge multiple PDF documents into one, extract specific pages, compress a large
            PDF to reduce its file size, convert JPG images to PDF, or add password protection — Pdfixo has
            you covered with 15+ powerful tools, all completely free.
          </p>
        </div>
      </section>
    </div>
  );
}
