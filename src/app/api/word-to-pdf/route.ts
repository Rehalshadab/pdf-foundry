import { NextResponse } from "next/server";
import { PDFDocument, StandardFonts } from "pdf-lib";
import mammoth from "mammoth";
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

    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const result = await mammoth.extractRawText({ buffer: fileBuffer });
    const text = result.value;

    const pdf = await PDFDocument.create();
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const fontSize = 12;
    const margin = 60;
    const lineHeight = fontSize * 1.5;

    const pageWidth = 612;
    const pageHeight = 792;
    const maxTextWidth = pageWidth - margin * 2;
    const maxLinesPerPage = Math.floor((pageHeight - margin * 2) / lineHeight);

    const paragraphs = text.split("\n");
    let currentPage = pdf.addPage([pageWidth, pageHeight]);
    let lineCount = 0;

    for (const paragraph of paragraphs) {
      if (!paragraph.trim()) {
        lineCount++;
        if (lineCount >= maxLinesPerPage) {
          currentPage = pdf.addPage([pageWidth, pageHeight]);
          lineCount = 0;
        }
        continue;
      }

      const words = paragraph.split(/\s+/);
      let currentLine = "";

      for (const word of words) {
        const testLine = currentLine ? `${currentLine} ${word}` : word;
        const textWidth = font.widthOfTextAtSize(testLine, fontSize);

        if (textWidth > maxTextWidth && currentLine) {
          const y = pageHeight - margin - lineCount * lineHeight;
          currentPage.drawText(currentLine, {
            x: margin,
            y,
            size: fontSize,
            font,
          });
          lineCount++;
          currentLine = word;

          if (lineCount >= maxLinesPerPage) {
            currentPage = pdf.addPage([pageWidth, pageHeight]);
            lineCount = 0;
          }
        } else {
          currentLine = testLine;
        }
      }

      if (currentLine) {
        const y = pageHeight - margin - lineCount * lineHeight;
        currentPage.drawText(currentLine, {
          x: margin,
          y,
          size: fontSize,
          font,
        });
        lineCount++;
      }

      if (lineCount >= maxLinesPerPage) {
        currentPage = pdf.addPage([pageWidth, pageHeight]);
        lineCount = 0;
      }
    }

    const pdfBytes = await pdf.save();

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="converted.pdf"',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to convert Word to PDF";
    return NextResponse.json({ error: message }, { status: 500 });
  } finally {
    await cleanupFiles(savedPath);
  }
}
