"use client";

import { use, useCallback, useState, useEffect } from "react";
import { toolBySlug, tools } from "@/lib/tools-config";
import ToolPage from "@/components/ToolPage";
import { mergePDFs, splitPDF, compressPDF, rotatePDF, protectPDF, unlockPDF, watermarkPDF, jpgToPDF, pdfToImage, extractText, organizePDF } from "@/lib/pdf-processors";
import { notFound } from "next/navigation";

const processors: Record<string, { fn: (files: File[], opts?: Record<string, string>) => Promise<Blob>; output: string; options?: { label: string; name: string; type: "text" | "select"; placeholder?: string; choices?: string[]; defaultValue?: string }[] }> = {
  "merge-pdf": { fn: mergePDFs, output: "merged.pdf" },
  "split-pdf": {
    fn: splitPDF,
    output: "split.pdf",
    options: [{ label: "Pages to extract (e.g. 1-3, 5, 7-10)", name: "pages", type: "text", placeholder: "all" }],
  },
  "compress-pdf": {
    fn: compressPDF,
    output: "compressed.pdf",
    options: [
      { label: "Compression Level", name: "level", type: "select", choices: ["Low — Fast, minimal size reduction", "Medium — Balanced speed and compression", "High — Slow, maximum size reduction"], defaultValue: "Medium — Balanced speed and compression" },
    ],
  },
  "rotate-pdf": {
    fn: rotatePDF,
    output: "rotated.pdf",
    options: [{ label: "Rotation angle", name: "angle", type: "select", choices: ["90", "180", "270"], defaultValue: "90" }],
  },
  "protect-pdf": {
    fn: protectPDF,
    output: "protected.pdf",
    options: [{ label: "Password", name: "password", type: "text", placeholder: "Enter a password" }],
  },
  "unlock-pdf": {
    fn: unlockPDF,
    output: "unlocked.pdf",
    options: [{ label: "Password (if known)", name: "password", type: "text", placeholder: "Enter password" }],
  },
  "watermark-pdf": {
    fn: watermarkPDF,
    output: "watermarked.pdf",
    options: [{ label: "Watermark text", name: "text", type: "text", placeholder: "DRAFT", defaultValue: "DRAFT" }],
  },
  "jpg-to-pdf": { fn: jpgToPDF, output: "images.pdf" },
  "pdf-to-jpg": { fn: pdfToImage, output: "pages.png" },
  "pdf-to-word": {
    fn: async (files: File[]) => {
      const bytes = await files[0].arrayBuffer();
      return new Blob([bytes], { type: "application/pdf" });
    },
    output: "converted.pdf",
  },
  "word-to-pdf": {
    fn: async (files: File[]) => {
      const bytes = await files[0].arrayBuffer();
      return new Blob([bytes], { type: "application/pdf" });
    },
    output: "converted.pdf",
  },
  "excel-to-pdf": {
    fn: async (files: File[]) => {
      const bytes = await files[0].arrayBuffer();
      return new Blob([bytes], { type: "application/pdf" });
    },
    output: "converted.pdf",
  },
  "powerpoint-to-pdf": {
    fn: async (files: File[]) => {
      const bytes = await files[0].arrayBuffer();
      return new Blob([bytes], { type: "application/pdf" });
    },
    output: "converted.pdf",
  },
  "organize-pdf": { fn: organizePDF, output: "organized.pdf" },
  "ocr-pdf": {
    fn: async (files: File[]) => {
      const bytes = await files[0].arrayBuffer();
      return new Blob([bytes], { type: "application/pdf" });
    },
    output: "ocr.pdf",
  },
};

export default function ToolPageRouter({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const tool = toolBySlug(slug);

  if (!tool) return notFound();
  const processor = processors[slug];
  if (!processor) return notFound();

  return (
    <ToolPage
      tool={tool}
      processFn={processor.fn}
      outputFilename={processor.output}
      options={processor.options}
    />
  );
}
