import { NextResponse } from "next/server";
import { PDFDocument } from "pdf-lib";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const archiver = require("archiver") as (type: string, options?: Record<string, unknown>) => Archiver;
import { Archiver } from "archiver";
import nodeFs from "fs";
import path from "path";
import fs from "fs/promises";
import { ensureUploadDir, saveUpload, cleanupFiles, cleanupDir, MAX_FILE_SIZE } from "@/lib/file-utils";

function parsePageRanges(pageStr: string, totalPages: number): number[] {
  if (pageStr === "all") {
    return Array.from({ length: totalPages }, (_, i) => i);
  }
  const pages: number[] = [];
  const parts = pageStr.split(",");
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.includes("-")) {
      const [startStr, endStr] = trimmed.split("-");
      const start = parseInt(startStr, 10) - 1;
      const end = parseInt(endStr, 10) - 1;
      for (let i = Math.max(0, start); i <= Math.min(end, totalPages - 1); i++) {
        pages.push(i);
      }
    } else {
      const pageNum = parseInt(trimmed, 10) - 1;
      if (pageNum >= 0 && pageNum < totalPages) {
        pages.push(pageNum);
      }
    }
  }
  return [...new Set(pages)];
}

export async function POST(request: Request) {
  let savedPath: string | null = null;
  let tempDir: string | null = null;
  try {
    await ensureUploadDir();
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const pagesStr = formData.get("pages") as string | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "File exceeds 100MB limit" }, { status: 400 });
    }

    if (!pagesStr) {
      return NextResponse.json({ error: "No pages specified" }, { status: 400 });
    }

    const saved = await saveUpload(file);
    savedPath = saved.path;

    const pdfBytes = await file.arrayBuffer();
    const pdf = await PDFDocument.load(pdfBytes);
    const totalPages = pdf.getPageCount();

    if (pagesStr === "single") {
      tempDir = path.join(process.cwd(), "uploads", `split-${Date.now()}`);
      await fs.mkdir(tempDir, { recursive: true });

      for (let i = 0; i < totalPages; i++) {
        const newPdf = await PDFDocument.create();
        const [page] = await newPdf.copyPages(pdf, [i]);
        newPdf.addPage(page);
        const bytes = await newPdf.save();
        await fs.writeFile(path.join(tempDir, `page-${i + 1}.pdf`), bytes);
      }

      const archive = archiver("zip", { zlib: { level: 6 } });
      const archivePath = path.join(tempDir, "split-pages.zip");
      const output = nodeFs.createWriteStream(archivePath);
      archive.pipe(output);
      archive.glob("*.pdf", { cwd: tempDir });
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
          "Content-Disposition": 'attachment; filename="split-pages.zip"',
        },
      });
    }

    const pageIndices = parsePageRanges(pagesStr, totalPages);
    if (pageIndices.length === 0) {
      return NextResponse.json({ error: "No valid pages specified" }, { status: 400 });
    }

    const newPdf = await PDFDocument.create();
    const copiedPages = await newPdf.copyPages(pdf, pageIndices);
    for (const page of copiedPages) {
      newPdf.addPage(page);
    }

    const newBytes = await newPdf.save();

    return new NextResponse(Buffer.from(newBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="split.pdf"',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to split PDF";
    return NextResponse.json({ error: message }, { status: 500 });
  } finally {
    await cleanupFiles(savedPath);
    if (tempDir) await cleanupDir(tempDir);
  }
}
