import { NextResponse } from "next/server";
import { PDFDocument } from "pdf-lib";
import { ensureUploadDir, saveUpload, cleanupFiles, MAX_FILE_SIZE } from "@/lib/file-utils";

export async function POST(request: Request) {
  const filesToCleanup: string[] = [];
  try {
    await ensureUploadDir();
    const formData = await request.formData();
    const files = formData.getAll("files") as File[];

    if (!files || files.length === 0) {
      return NextResponse.json({ error: "No files provided" }, { status: 400 });
    }

    if (files.length < 2) {
      return NextResponse.json({ error: "At least 2 files required to merge" }, { status: 400 });
    }

    for (const file of files) {
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json({ error: `File ${file.name} exceeds 100MB limit` }, { status: 400 });
      }
    }

    const mergedPdf = await PDFDocument.create();

    for (const file of files) {
      const saved = await saveUpload(file);
      filesToCleanup.push(saved.path);

      const pdfBytes = await file.arrayBuffer();
      const pdf = await PDFDocument.load(pdfBytes);
      const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
      for (const page of copiedPages) {
        mergedPdf.addPage(page);
      }
    }

    const mergedBytes = await mergedPdf.save();

    return new NextResponse(Buffer.from(mergedBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="merged.pdf"',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to merge PDFs";
    return NextResponse.json({ error: message }, { status: 500 });
  } finally {
    await cleanupFiles(...filesToCleanup);
  }
}
