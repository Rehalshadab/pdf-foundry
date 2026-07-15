import { NextResponse } from "next/server";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const archiver = require("archiver") as (type: string, options?: Record<string, unknown>) => Archiver;
import { Archiver } from "archiver";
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
    const quality = Math.min(100, Math.max(1, parseInt(formData.get("quality") as string || "90", 10)));
    const dpi = Math.min(300, Math.max(72, parseInt(formData.get("dpi") as string || "150", 10)));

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

    tempDir = path.join(process.cwd(), "uploads", `pdf2jpg-${Date.now()}`);
    await fs.mkdir(tempDir, { recursive: true });

    const scale = dpi / 72;

    for (let i = 1; i <= numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale });

      const canvas = new OffscreenCanvas(viewport.width, viewport.height);
      const ctx = canvas.getContext("2d")!;

      await page.render({ canvasContext: ctx as unknown as CanvasRenderingContext2D, viewport }).promise;

      const blob = await canvas.convertToBlob({ type: "image/jpeg", quality: quality / 100 });
      const buffer = Buffer.from(await blob.arrayBuffer());
      await fs.writeFile(path.join(tempDir, `page-${i}.jpg`), buffer);
    }

    const archivePath = path.join(tempDir, "output.zip");
    const output = nodeFs.createWriteStream(archivePath);
    const archive = archiver("zip", { zlib: { level: 6 } });
    archive.pipe(output);
    archive.glob("*.jpg", { cwd: tempDir });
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
        "Content-Disposition": 'attachment; filename="pdf-images.zip"',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to convert PDF to JPG";
    return NextResponse.json({ error: message }, { status: 500 });
  } finally {
    await cleanupFiles(savedPath);
    if (tempDir) await cleanupDir(tempDir);
  }
}
