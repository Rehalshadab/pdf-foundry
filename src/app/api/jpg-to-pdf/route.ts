import { NextResponse } from "next/server";
import { PDFDocument, PageSizes } from "pdf-lib";
import { ensureUploadDir, saveUpload, cleanupFiles, MAX_FILE_SIZE } from "@/lib/file-utils";

const PAGE_SIZES: Record<string, [number, number]> = {
  a4: PageSizes.A4,
  letter: PageSizes.Letter,
};

const MARGINS: Record<string, number> = {
  none: 0,
  small: 20,
  medium: 40,
  large: 72,
};

export async function POST(request: Request) {
  const filesToCleanup: string[] = [];
  try {
    await ensureUploadDir();
    const formData = await request.formData();
    const files = formData.getAll("files") as File[];
    const pageSize = (formData.get("pageSize") as string) || "fit";
    const orientation = (formData.get("orientation") as string) || "auto";
    const marginSize = (formData.get("margin") as string) || "none";

    if (!files || files.length === 0) {
      return NextResponse.json({ error: "No files provided" }, { status: 400 });
    }

    for (const file of files) {
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json({ error: `File ${file.name} exceeds 100MB limit` }, { status: 400 });
      }
    }

    const margin = MARGINS[marginSize] ?? 0;
    const pdf = await PDFDocument.create();

    for (const file of files) {
      const saved = await saveUpload(file);
      filesToCleanup.push(saved.path);

      const imageBytes = await file.arrayBuffer();
      const ext = file.name.toLowerCase().split(".").pop();

      let image;
      if (ext === "png") {
        image = await pdf.embedPng(imageBytes);
      } else {
        image = await pdf.embedJpg(imageBytes);
      }

      const imgWidth = image.width;
      const imgHeight = image.height;

      let pageWidth: number;
      let pageHeight: number;

      if (pageSize === "fit") {
        pageWidth = imgWidth + margin * 2;
        pageHeight = imgHeight + margin * 2;
      } else {
        const fixedSize = PAGE_SIZES[pageSize] || PageSizes.A4;
        let fw = fixedSize[0];
        let fh = fixedSize[1];

        if (orientation === "landscape") {
          [fw, fh] = [Math.max(fw, fh), Math.min(fw, fh)];
        } else if (orientation === "portrait") {
          [fw, fh] = [Math.min(fw, fh), Math.max(fw, fh)];
        } else {
          if (imgWidth > imgHeight && fw < fh) {
            [fw, fh] = [fh, fw];
          }
        }

        pageWidth = fw;
        pageHeight = fh;
      }

      const page = pdf.addPage([pageWidth, pageHeight]);

      let drawW: number;
      let drawH: number;

      if (pageSize === "fit") {
        drawW = imgWidth;
        drawH = imgHeight;
      } else {
        const availW = pageWidth - margin * 2;
        const availH = pageHeight - margin * 2;
        const scale = Math.min(availW / imgWidth, availH / imgHeight, 1);
        drawW = imgWidth * scale;
        drawH = imgHeight * scale;
      }

      const x = (pageWidth - drawW) / 2;
      const y = (pageHeight - drawH) / 2;

      page.drawImage(image, { x, y, width: drawW, height: drawH });
    }

    const pdfBytes = await pdf.save();

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="images.pdf"',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to convert images to PDF";
    return NextResponse.json({ error: message }, { status: 500 });
  } finally {
    await cleanupFiles(...filesToCleanup);
  }
}
