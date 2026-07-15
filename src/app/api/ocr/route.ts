import { NextResponse } from "next/server";
import { PDFDocument, StandardFonts } from "pdf-lib";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const archiver = require("archiver") as (type: string, options?: Record<string, unknown>) => Archiver;
import { Archiver } from "archiver";
import Tesseract from "tesseract.js";
import nodeFs from "fs";
import path from "path";
import fs from "fs/promises";
import { ensureUploadDir, saveUpload, cleanupFiles, cleanupDir, MAX_FILE_SIZE } from "@/lib/file-utils";

export async function POST(request: Request) {
  let savedPath: string | null = null;
  let tempDir: string | null = null;
  try {
    await ensureUploadDir();
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "File exceeds 100MB limit" }, { status: 400 });
    }

    const saved = await saveUpload(file);
    savedPath = saved.path;

    const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs");
    pdfjsLib.GlobalWorkerOptions.workerSrc = "";

    const pdfBytes = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: pdfBytes }).promise;
    const numPages = pdf.numPages;

    tempDir = path.join(process.cwd(), "uploads", `ocr-${Date.now()}`);
    await fs.mkdir(tempDir, { recursive: true });

    const ocrPdf = await PDFDocument.create();
    const font = await ocrPdf.embedFont(StandardFonts.Helvetica);
    const allText: string[] = [];

    for (let i = 1; i <= numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 2 });

      const canvas = new OffscreenCanvas(viewport.width, viewport.height);
      const ctx = canvas.getContext("2d")!;

      await page.render({ canvasContext: ctx as unknown as CanvasRenderingContext2D, viewport }).promise;

      const blob = await canvas.convertToBlob({ type: "image/png" });
      const imageBuffer = Buffer.from(await blob.arrayBuffer());

      const {
        data: { text },
      } = await Tesseract.recognize(imageBuffer, "eng");

      allText.push(text);

      const pdfPage = ocrPdf.addPage([612, 792]);
      const fontSize = 10;
      const margin = 50;
      const lineHeight = fontSize * 1.4;
      const maxTextWidth = 612 - margin * 2;

      const lines = text.split("\n");
      let y = 792 - margin;

      for (const line of lines) {
        if (y < margin) break;

        const words = line.split(/\s+/);
        let currentLine = "";

        for (const word of words) {
          const testLine = currentLine ? `${currentLine} ${word}` : word;
          const textWidth = font.widthOfTextAtSize(testLine, fontSize);

          if (textWidth > maxTextWidth && currentLine) {
            if (y < margin) break;
            pdfPage.drawText(currentLine, {
              x: margin,
              y,
              size: fontSize,
              font,
            });
            y -= lineHeight;
            currentLine = word;
          } else {
            currentLine = testLine;
          }
        }

        if (currentLine && y >= margin) {
          pdfPage.drawText(currentLine, {
            x: margin,
            y,
            size: fontSize,
            font,
          });
          y -= lineHeight;
        }
      }
    }

    const ocrPdfBytes = await ocrPdf.save();
    await fs.writeFile(path.join(tempDir, "searchable.pdf"), ocrPdfBytes);
    await fs.writeFile(path.join(tempDir, "extracted-text.txt"), allText.join("\n\n---\n\n"));

    const archivePath = path.join(tempDir, "ocr-result.zip");
    const output = nodeFs.createWriteStream(archivePath);
    const archive = archiver("zip", { zlib: { level: 6 } });
    archive.pipe(output);
    archive.glob("*", {
      cwd: tempDir,
      ignore: ["ocr-result.zip"],
    });
    await archive.finalize();
    await new Promise<void>((resolve, reject) => {
      output.on("close", resolve);
      output.on("error", reject);
    });

    const zipBytes = await fs.readFile(archivePath);

    return new NextResponse(zipBytes, {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": 'attachment; filename="ocr-result.zip"',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to perform OCR";
    return NextResponse.json({ error: message }, { status: 500 });
  } finally {
    await cleanupFiles(savedPath);
    if (tempDir) await cleanupDir(tempDir);
  }
}
