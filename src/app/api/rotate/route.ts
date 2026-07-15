import { NextResponse } from "next/server";
import { PDFDocument, degrees } from "pdf-lib";
import { ensureUploadDir, saveUpload, cleanupFiles, MAX_FILE_SIZE } from "@/lib/file-utils";

export async function POST(request: Request) {
  let savedPath: string | null = null;
  try {
    await ensureUploadDir();
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const angleStr = formData.get("angle") as string | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "File exceeds 100MB limit" }, { status: 400 });
    }

    const angle = parseInt(angleStr || "90", 10);
    if (![90, 180, 270].includes(angle)) {
      return NextResponse.json({ error: "Angle must be 90, 180, or 270" }, { status: 400 });
    }

    const saved = await saveUpload(file);
    savedPath = saved.path;

    const pdfBytes = await file.arrayBuffer();
    const pdf = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
    const pages = pdf.getPages();

    for (const page of pages) {
      const currentRotation = page.getRotation().angle;
      page.setRotation(degrees(currentRotation + angle));
    }

    const rotatedBytes = await pdf.save();

    return new NextResponse(Buffer.from(rotatedBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="rotated.pdf"',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to rotate PDF";
    return NextResponse.json({ error: message }, { status: 500 });
  } finally {
    await cleanupFiles(savedPath);
  }
}
