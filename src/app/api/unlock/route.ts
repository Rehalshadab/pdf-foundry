import { NextResponse } from "next/server";
import { PDFDocument } from "pdf-lib";
import { ensureUploadDir, saveUpload, cleanupFiles, MAX_FILE_SIZE } from "@/lib/file-utils";

export async function POST(request: Request) {
  let savedPath: string | null = null;
  try {
    await ensureUploadDir();
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const password = formData.get("password") as string | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "File exceeds 100MB limit" }, { status: 400 });
    }

    const saved = await saveUpload(file);
    savedPath = saved.path;

    const pdfBytes = await file.arrayBuffer();
    let pdf: PDFDocument;

    try {
      if (password) {
        pdf = await PDFDocument.load(pdfBytes, {
          // @ts-expect-error - pdf-lib supports password at runtime but types don't expose it
          password,
        });
      } else {
        pdf = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
      }
    } catch {
      return NextResponse.json(
        { error: "Failed to unlock PDF. It may require a password." },
        { status: 400 }
      );
    }

    const unlockedBytes = await pdf.save();

    return new NextResponse(Buffer.from(unlockedBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="unlocked.pdf"',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to unlock PDF";
    return NextResponse.json({ error: message }, { status: 500 });
  } finally {
    await cleanupFiles(savedPath);
  }
}
