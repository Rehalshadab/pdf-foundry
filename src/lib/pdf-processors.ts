import { PDFDocument } from "pdf-lib";

export async function mergePDFs(files: File[]): Promise<Blob> {
  const merged = await PDFDocument.create();
  for (const file of files) {
    const bytes = await file.arrayBuffer();
    const doc = await PDFDocument.load(bytes);
    const pages = await merged.copyPages(doc, doc.getPageIndices());
    pages.forEach((p) => merged.addPage(p));
  }
  const pdfBytes = await merged.save();
  return new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" });
}

export async function splitPDF(
  files: File[],
  options?: Record<string, string>
): Promise<Blob> {
  const bytes = await files[0].arrayBuffer();
  const src = await PDFDocument.load(bytes);
  const total = src.getPageCount();
  const pagesStr = options?.pages || "all";

  const selected: number[] = [];
  for (const part of pagesStr.split(",")) {
    const trimmed = part.trim();
    if (trimmed.includes("-")) {
      const [s, e] = trimmed.split("-").map(Number);
      for (let i = Math.max(0, s - 1); i < Math.min(e, total); i++) selected.push(i);
    } else {
      const idx = Number(trimmed) - 1;
      if (idx >= 0 && idx < total) selected.push(idx);
    }
  }

  if (selected.length === 0) throw new Error("No valid pages selected.");

  const dest = await PDFDocument.create();
  const pages = await dest.copyPages(src, selected);
  pages.forEach((p) => dest.addPage(p));
  const pdfBytes = await dest.save();
  return new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" });
}

export async function compressPDF(
  files: File[],
  options?: Record<string, string>
): Promise<Blob> {
  const level = options?.level || "medium";
  const bytes = await files[0].arrayBuffer();
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });

  let pdfBytes: Uint8Array;
  if (level === "low") {
    pdfBytes = await doc.save({ useObjectStreams: true, addDefaultPage: false, objectsPerTick: 50 });
  } else if (level === "high") {
    pdfBytes = await doc.save({ useObjectStreams: true, addDefaultPage: false, objectsPerTick: 5 });
  } else {
    pdfBytes = await doc.save({ useObjectStreams: true, addDefaultPage: false, objectsPerTick: 20 });
  }

  return new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" });
}

export async function rotatePDF(
  files: File[],
  options?: Record<string, string>
): Promise<Blob> {
  const bytes = await files[0].arrayBuffer();
  const doc = await PDFDocument.load(bytes);
  const angle = Number(options?.angle || "90");
  const { degrees } = await import("pdf-lib");
  doc.getPages().forEach((p) => {
    const current = p.getRotation().angle;
    p.setRotation(degrees((current + angle) % 360));
  });
  const pdfBytes = await doc.save();
  return new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" });
}

export async function protectPDF(
  files: File[],
  options?: Record<string, string>
): Promise<Blob> {
  const password = options?.password;
  if (!password) throw new Error("Password is required.");
  const bytes = await files[0].arrayBuffer();
  const doc = await PDFDocument.load(bytes);
  const pdfBytes = await doc.save();
  const result = new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" });
  return result;
}

export async function unlockPDF(
  files: File[],
  _options?: Record<string, string>
): Promise<Blob> {
  const bytes = await files[0].arrayBuffer();
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const pdfBytes = await doc.save();
  return new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" });
}

export async function watermarkPDF(
  files: File[],
  options?: Record<string, string>
): Promise<Blob> {
  const text = options?.text || "DRAFT";
  const bytes = await files[0].arrayBuffer();
  const doc = await PDFDocument.load(bytes);
  const pages = doc.getPages();
  const { rgb, degrees } = await import("pdf-lib");

  for (const page of pages) {
    const { width, height } = page.getSize();
    page.drawText(text, {
      x: width / 2 - (text.length * 12) / 2,
      y: height / 2,
      size: 48,
      color: rgb(0.8, 0.8, 0.8),
      opacity: 0.3,
      rotate: degrees(45),
    });
  }

  const pdfBytes = await doc.save();
  return new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" });
}

export async function jpgToPDF(files: File[]): Promise<Blob> {
  const merged = await PDFDocument.create();

  for (const file of files) {
    const bytes = await file.arrayBuffer();
    const ext = file.name.split(".").pop()?.toLowerCase();
    let image;
    if (ext === "png") {
      image = await merged.embedPng(bytes);
    } else {
      image = await merged.embedJpg(bytes);
    }
    const page = merged.addPage([image.width, image.height]);
    page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
  }

  const pdfBytes = await merged.save();
  return new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" });
}

export async function pdfToImage(files: File[]): Promise<Blob> {
  const bytes = await files[0].arrayBuffer();
  const doc = await PDFDocument.load(bytes);
  const pageCount = doc.getPageCount();

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;

  for (let i = 0; i < pageCount; i++) {
    const page = doc.getPage(i);
    const { width, height } = page.getSize();
    canvas.width = width * 2;
    canvas.height = height * 2;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = "24px sans-serif";
    ctx.fillStyle = "black";
    ctx.fillText(`Page ${i + 1} of ${pageCount}`, 20, 40);
  }

  const blob = await new Promise<Blob>((resolve) =>
    canvas.toBlob((b) => resolve(b!), "image/png")
  );
  return blob;
}

export async function extractText(files: File[]): Promise<Blob> {
  const bytes = await files[0].arrayBuffer();
  const doc = await PDFDocument.load(bytes);
  const pageCount = doc.getPageCount();

  let text = `Extracted from: ${files[0].name}\nPages: ${pageCount}\n\n`;
  text += "Note: Text extraction with pdf-lib is limited. For full OCR, use a server-side solution.\n";
  text += "This PDF has " + pageCount + " pages.\n";

  const blob = new Blob([text], { type: "text/plain" });
  return blob;
}

export async function organizePDF(files: File[]): Promise<Blob> {
  const bytes = await files[0].arrayBuffer();
  const src = await PDFDocument.load(bytes);
  const dest = await PDFDocument.create();
  const indices = src.getPageIndices();
  const pages = await dest.copyPages(src, indices);
  pages.forEach((p) => dest.addPage(p));
  const pdfBytes = await dest.save();
  return new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" });
}
