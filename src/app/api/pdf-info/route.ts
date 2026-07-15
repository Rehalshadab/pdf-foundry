import { NextResponse } from "next/server";
import { PDFDocument } from "pdf-lib";
import { ensureUploadDir, saveUpload, cleanupFiles, MAX_FILE_SIZE } from "@/lib/file-utils";

export async function POST(request: Request) {
  let savedPath: string | null = null;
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

    const pdfBytes = await file.arrayBuffer();
    const pdf = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });

    const pages = pdf.getPages();
    const pageSizes = pages.map((page) => {
      const { width, height } = page.getSize();
      return { width: Math.round(width * 100) / 100, height: Math.round(height * 100) / 100 };
    });

    const title = pdf.getTitle() || "";
    const author = pdf.getAuthor() || "";
    const subject = pdf.getSubject() || "";
    const creator = pdf.getCreator() || "";
    const producer = pdf.getProducer() || "";

    return NextResponse.json({
      pages: pdf.getPageCount(),
      title,
      author,
      subject,
      creator,
      producer,
      pageSizes,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to get PDF info";
    return NextResponse.json({ error: message }, { status: 500 });
  } finally {
    await cleanupFiles(savedPath);
  }
}
