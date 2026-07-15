import { NextResponse } from "next/server";
import { Document, Packer, Paragraph, TextRun } from "docx";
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

    const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs");
    pdfjsLib.GlobalWorkerOptions.workerSrc = "";

    const pdfBytes = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: pdfBytes }).promise;
    const numPages = pdf.numPages;

    const paragraphs: Paragraph[] = [];

    for (let i = 1; i <= numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();

      const items = content.items as Array<{
        str: string;
        transform: number[];
        width: number;
        height: number;
      }>;

      let lastY: number | null = null;
      let lineText = "";

      for (const item of items) {
        const y = item.transform[5];

        if (lastY !== null && Math.abs(y - lastY) > 5) {
          if (lineText.trim()) {
            paragraphs.push(
              new Paragraph({
                children: [new TextRun({ text: lineText.trim(), size: 24 })],
              })
            );
          }
          lineText = "";
        }

        lineText += item.str;
        lastY = y;
      }

      if (lineText.trim()) {
        paragraphs.push(
          new Paragraph({
            children: [new TextRun({ text: lineText.trim(), size: 24 })],
          })
        );
      }

      if (i < numPages) {
        paragraphs.push(
          new Paragraph({
            children: [new TextRun({ text: "" })],
            pageBreakBefore: true,
          })
        );
      }
    }

    const doc = new Document({
      sections: [{ children: paragraphs }],
    });

    const buffer = await Packer.toBuffer(doc);

    return new NextResponse(Buffer.from(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": 'attachment; filename="converted.docx"',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to convert PDF to Word";
    return NextResponse.json({ error: message }, { status: 500 });
  } finally {
    await cleanupFiles(savedPath);
  }
}
