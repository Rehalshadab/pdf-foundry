import { NextResponse } from "next/server";
import { PDFDocument } from "pdf-lib";
import { ensureUploadDir, saveUpload, cleanupFiles, MAX_FILE_SIZE } from "@/lib/file-utils";

export async function POST(request: Request) {
  let savedPath: string | null = null;
  try {
    await ensureUploadDir();
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const level = formData.get("level") as string | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "File exceeds 100MB limit" }, { status: 400 });
    }

    const saved = await saveUpload(file);
    savedPath = saved.path;
    const originalSize = file.size;

    const pdfBytes = await file.arrayBuffer();
    const pdf = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });

    const useObjectStreams = level !== "low";
    const saveOptions: Record<string, unknown> = {
      useObjectStreams,
    };

    if (level === "high") {
      saveOptions.objectsPerTick = 50;
    }

    const compressedBytes = await pdf.save(saveOptions);
    const compressedSize = compressedBytes.length;

    return new NextResponse(Buffer.from(compressedBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="compressed.pdf"',
        "X-Original-Size": String(originalSize),
        "X-Compressed-Size": String(compressedSize),
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to compress PDF";
    return NextResponse.json({ error: message }, { status: 500 });
  } finally {
    await cleanupFiles(savedPath);
  }
}
