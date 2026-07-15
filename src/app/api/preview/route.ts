import { NextResponse } from "next/server";
import { ensureUploadDir, saveUpload, cleanupFiles, MAX_FILE_SIZE } from "@/lib/file-utils";

export async function POST(request: Request) {
  let savedPath: string | null = null;
  try {
    await ensureUploadDir();
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const pageStr = formData.get("page") as string | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "File exceeds 100MB limit" }, { status: 400 });
    }

    const pageNum = parseInt(pageStr || "1", 10);
    if (isNaN(pageNum) || pageNum < 1) {
      return NextResponse.json({ error: "Invalid page number" }, { status: 400 });
    }

    const saved = await saveUpload(file);
    savedPath = saved.path;

    const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs");
    pdfjsLib.GlobalWorkerOptions.workerSrc = "";

    const pdfBytes = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: pdfBytes }).promise;

    if (pageNum > pdf.numPages) {
      return NextResponse.json(
        { error: `Page ${pageNum} does not exist. PDF has ${pdf.numPages} pages.` },
        { status: 400 }
      );
    }

    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale: 2 });

    const canvas = new OffscreenCanvas(viewport.width, viewport.height);
    const ctx = canvas.getContext("2d")!;

    await page.render({ canvasContext: ctx as unknown as CanvasRenderingContext2D, viewport }).promise;

    const blob = await canvas.convertToBlob({ type: "image/png" });
    const buffer = Buffer.from(await blob.arrayBuffer());

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="page-${pageNum}.png"`,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to generate preview";
    return NextResponse.json({ error: message }, { status: 500 });
  } finally {
    await cleanupFiles(savedPath);
  }
}
