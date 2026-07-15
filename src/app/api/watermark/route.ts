import { NextResponse } from "next/server";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { ensureUploadDir, saveUpload, cleanupFiles, MAX_FILE_SIZE } from "@/lib/file-utils";

type Position = "center" | "top-left" | "top-right" | "bottom-left" | "bottom-right";

function getPosition(
  pageWidth: number,
  pageHeight: number,
  textWidth: number,
  textHeight: number,
  position: Position,
  margin: number = 40
): { x: number; y: number } {
  switch (position) {
    case "top-left":
      return { x: margin, y: pageHeight - margin - textHeight };
    case "top-right":
      return { x: pageWidth - margin - textWidth, y: pageHeight - margin - textHeight };
    case "bottom-left":
      return { x: margin, y: margin };
    case "bottom-right":
      return { x: pageWidth - margin - textWidth, y: margin };
    case "center":
    default:
      return {
        x: (pageWidth - textWidth) / 2,
        y: (pageHeight - textHeight) / 2,
      };
  }
}

export async function POST(request: Request) {
  let savedPath: string | null = null;
  try {
    await ensureUploadDir();
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const text = formData.get("text") as string | null;
    const opacityStr = formData.get("opacity") as string | null;
    const fontSizeStr = formData.get("fontSize") as string | null;
    const position = (formData.get("position") as string as Position) || "center";

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "File exceeds 100MB limit" }, { status: 400 });
    }

    if (!text) {
      return NextResponse.json({ error: "Watermark text is required" }, { status: 400 });
    }

    const opacity = Math.min(1, Math.max(0, parseFloat(opacityStr || "0.3")));
    const fontSize = parseInt(fontSizeStr || "50", 10);

    const saved = await saveUpload(file);
    savedPath = saved.path;

    const pdfBytes = await file.arrayBuffer();
    const pdf = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const pages = pdf.getPages();

    for (const page of pages) {
      const { width, height } = page.getSize();
      const textWidth = font.widthOfTextAtSize(text, fontSize);
      const textHeight = fontSize;

      const { x, y } = getPosition(width, height, textWidth, textHeight, position);

      page.drawText(text, {
        x,
        y,
        size: fontSize,
        font,
        color: rgb(0.5, 0.5, 0.5),
        opacity,
      });
    }

    const watermarkedBytes = await pdf.save();

    return new NextResponse(Buffer.from(watermarkedBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="watermarked.pdf"',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to add watermark";
    return NextResponse.json({ error: message }, { status: 500 });
  } finally {
    await cleanupFiles(savedPath);
  }
}
