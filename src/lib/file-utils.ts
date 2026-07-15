import path from "path";
import fs from "fs/promises";

export const MAX_FILE_SIZE = 100 * 1024 * 1024;
export const UPLOAD_DIR = path.join(process.cwd(), "uploads");

export async function ensureUploadDir(): Promise<void> {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
}

export async function saveUpload(
  file: File
): Promise<{ path: string; size: number; originalName: string }> {
  const originalName = file.name;
  const ext = path.extname(originalName);
  const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
  const filePath = path.join(UPLOAD_DIR, uniqueName);

  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(filePath, buffer);

  return { path: filePath, size: buffer.length, originalName };
}

export async function cleanupFiles(...paths: (string | undefined | null)[]): Promise<void> {
  for (const p of paths) {
    if (p) {
      try {
        await fs.unlink(p);
      } catch {
        // ignore errors
      }
    }
  }
}

export async function cleanupDir(dirPath: string): Promise<void> {
  try {
    await fs.rm(dirPath, { recursive: true, force: true });
  } catch {
    // ignore errors
  }
}
