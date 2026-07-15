import { NextResponse } from "next/server";
import { PDFDocument, degrees } from "pdf-lib";
import { ensureUploadDir, saveUpload, cleanupFiles, MAX_FILE_SIZE } from "@/lib/file-utils";

interface Action {
  action: "move" | "delete" | "duplicate" | "rotate";
  pages: number[];
  target?: number;
  angle?: number;
}

export async function POST(request: Request) {
  let savedPath: string | null = null;
  try {
    await ensureUploadDir();
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const actionsStr = formData.get("actions") as string | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "File exceeds 100MB limit" }, { status: 400 });
    }

    if (!actionsStr) {
      return NextResponse.json({ error: "No actions provided" }, { status: 400 });
    }

    let actions: Action[];
    try {
      actions = JSON.parse(actionsStr);
    } catch {
      return NextResponse.json({ error: "Invalid actions JSON" }, { status: 400 });
    }

    if (!Array.isArray(actions) || actions.length === 0) {
      return NextResponse.json({ error: "Actions must be a non-empty array" }, { status: 400 });
    }

    const saved = await saveUpload(file);
    savedPath = saved.path;

    const pdfBytes = await file.arrayBuffer();
    const pdf = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
    const totalPages = pdf.getPageCount();

    for (const action of actions) {
      const pageIndexes = action.pages.filter((p) => p >= 0 && p < totalPages);
      if (pageIndexes.length === 0) continue;

      switch (action.action) {
        case "delete": {
          const sorted = [...pageIndexes].sort((a, b) => b - a);
          for (const idx of sorted) {
            pdf.removePage(idx);
          }
          break;
        }
        case "rotate": {
          const angle = action.angle || 90;
          for (const idx of pageIndexes) {
            const page = pdf.getPage(idx);
            const current = page.getRotation().angle;
            page.setRotation(degrees(current + angle));
          }
          break;
        }
        case "duplicate": {
          const pagesToDuplicate = [...pageIndexes].sort((a, b) => a - b);
          for (const idx of pagesToDuplicate) {
            const [copiedPage] = await pdf.copyPages(pdf, [idx]);
            const insertAt = action.target !== undefined
              ? Math.min(action.target, pdf.getPageCount())
              : pdf.getPageCount();
            pdf.insertPage(insertAt, copiedPage);
          }
          break;
        }
        case "move": {
          if (action.target === undefined || pageIndexes.length !== 1) break;
          const fromIdx = pageIndexes[0];
          const toIdx = Math.min(Math.max(0, action.target), pdf.getPageCount() - 1);
          if (fromIdx === toIdx) break;
          const [movedPage] = await pdf.copyPages(pdf, [fromIdx]);
          const removeIdx = fromIdx > toIdx ? fromIdx + 1 : fromIdx;
          pdf.removePage(removeIdx);
          pdf.insertPage(fromIdx < toIdx ? toIdx : toIdx, movedPage);
          break;
        }
      }
    }

    const organizedBytes = await pdf.save();

    return new NextResponse(Buffer.from(organizedBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="organized.pdf"',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to organize PDF";
    return NextResponse.json({ error: message }, { status: 500 });
  } finally {
    await cleanupFiles(savedPath);
  }
}
