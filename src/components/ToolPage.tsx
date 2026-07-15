"use client";

import { useState, useCallback, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Upload, X, File, Loader2, CheckCircle2, AlertCircle, GripVertical, ChevronUp, ChevronDown, Download } from "lucide-react";
import { formatFileSize } from "@/lib/utils";

export interface ToolOption {
  name: string;
  label: string;
  type: "text" | "select" | "range";
  placeholder?: string;
  choices?: { label: string; value: string }[];
  defaultValue?: string;
  min?: number;
  max?: number;
}

interface ToolPageProps {
  slug: string;
  title: string;
  description: string;
  accept: string;
  multiple: boolean;
  maxFiles?: number;
  options?: ToolOption[];
}

type Status = "idle" | "uploading" | "processing" | "success" | "error";

export default function ToolPage({ slug, title, description, accept, multiple, maxFiles = 20, options }: ToolPageProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultFilename, setResultFilename] = useState("");
  const [originalSize, setOriginalSize] = useState(0);
  const [compressedSize, setCompressedSize] = useState(0);
  const [optionValues, setOptionValues] = useState<Record<string, string>>(
    options?.reduce((acc, o) => ({ ...acc, [o.name]: o.defaultValue || "" }), {}) || {}
  );
  const [dragOver, setDragOver] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const acceptMap: Record<string, string[]> = {
    ".pdf": ["application/pdf"],
    ".jpg": ["image/jpeg"], ".jpeg": ["image/jpeg"],
    ".png": ["image/png"], ".webp": ["image/webp"],
    ".doc": ["application/msword"],
    ".docx": ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
    ".xls": ["application/vnd.ms-excel"],
    ".xlsx": ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
  };

  const handleFiles = useCallback((incoming: FileList | File[]) => {
    const arr = Array.from(incoming);
    const filtered = arr.filter((f) => {
      const ext = "." + f.name.split(".").pop()?.toLowerCase();
      return acceptMap[ext] || true;
    });
    const limited = multiple ? filtered.slice(0, maxFiles) : filtered.slice(0, 1);
    setFiles((prev) => (multiple ? [...prev, ...limited].slice(0, maxFiles) : limited));
  }, [multiple, maxFiles]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const removeFile = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const moveFile = (from: number, to: number) => {
    if (to < 0 || to >= files.length) return;
    setFiles((prev) => {
      const arr = [...prev];
      const [item] = arr.splice(from, 1);
      arr.splice(to, 0, item);
      return arr;
    });
  };

  const onDragStartFile = (idx: number) => setDragIdx(idx);
  const onDragOverFile = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    if (dragIdx !== null && dragIdx !== idx) {
      setFiles((prev) => {
        const arr = [...prev];
        const [item] = arr.splice(dragIdx, 1);
        arr.splice(idx, 0, item);
        return arr;
      });
      setDragIdx(idx);
    }
  };
  const onDragEndFile = () => setDragIdx(null);

  const handleProcess = useCallback(async () => {
    if (files.length === 0) return;
    setStatus("uploading");
    setProgress(0);
    setError("");
    setOriginalSize(0);
    setCompressedSize(0);

    const totalSize = files.reduce((s, f) => s + f.size, 0);
    setOriginalSize(totalSize);

    try {
      const formData = new FormData();
      if (multiple) {
        files.forEach((f) => formData.append("files", f));
      } else {
        formData.append("file", files[0]);
      }
      Object.entries(optionValues).forEach(([k, v]) => formData.append(k, v));

      const blob = await new Promise<Blob>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 50));
        };
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(xhr.response);
          } else {
            try {
              const err = JSON.parse(xhr.responseText);
              reject(new Error(err.error || err.detail || "Processing failed"));
            } catch {
              reject(new Error("Processing failed"));
            }
          }
        };
        xhr.onerror = () => reject(new Error("Network error. Please try again."));
        xhr.responseType = "blob";
        xhr.open("POST", `/api/${slug}`);
        xhr.send(formData);
      });

      setProgress(70);
      setStatus("processing");

      // Simulate processing progress
      for (let p = 70; p < 100; p += 5) {
        await new Promise((r) => setTimeout(r, 100));
        setProgress(p);
      }

      setProgress(100);

      const disp = blob.type === "application/zip" ? "output.zip"
        : blob.type === "application/pdf" ? "output.pdf"
        : blob.type === "image/jpeg" ? "output.jpg"
        : blob.type === "image/png" ? "output.png"
        : blob.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ? "output.docx"
        : "output.txt";

      setResultBlob(blob);
      setCompressedSize(blob.size);
      setResultFilename(slug.replace(/-/g, "_") + "." + disp.split(".").pop());
      setStatus("success");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }, [files, slug, multiple, optionValues]);

  const downloadResult = () => {
    if (!resultBlob) return;
    const url = URL.createObjectURL(resultBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = resultFilename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const reset = () => {
    setStatus("idle");
    setFiles([]);
    setProgress(0);
    setError("");
    setResultBlob(null);
    setOriginalSize(0);
    setCompressedSize(0);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Tools
      </Link>

      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold">{title}</h1>
        <p className="text-muted-foreground mt-2">{description}</p>
      </div>

      {/* IDLE: Upload + Options */}
      {status === "idle" && (
        <div className="space-y-6 animate-fade-in">
          {/* Drop Zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            className={`drop-zone rounded-2xl p-8 sm:p-12 text-center cursor-pointer transition-all ${dragOver ? "drag-over" : ""}`}
          >
            <input
              ref={inputRef}
              type="file"
              accept={accept}
              multiple={multiple}
              className="hidden"
              onChange={(e) => e.target.files && handleFiles(e.target.files)}
            />
            <div className="flex flex-col items-center gap-4">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-colors ${dragOver ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                <Upload className="w-8 h-8" />
              </div>
              <div>
                <p className="text-lg font-semibold">{dragOver ? "Drop your files here" : "Drag & drop your files here"}</p>
                <p className="text-sm text-muted-foreground mt-1">or click to browse &middot; Max 100 MB per file</p>
              </div>
            </div>
          </div>

          {/* File List */}
          {files.length > 0 && (
            <div className="space-y-2 animate-fade-in">
              <p className="text-sm font-medium text-muted-foreground">{files.length} file{files.length > 1 ? "s" : ""} selected ({formatFileSize(files.reduce((s, f) => s + f.size, 0))})</p>
              {files.map((f, i) => (
                <div
                  key={i}
                  draggable
                  onDragStart={() => onDragStartFile(i)}
                  onDragOver={(e) => onDragOverFile(e, i)}
                  onDragEnd={onDragEndFile}
                  className="flex items-center gap-3 bg-muted rounded-xl px-4 py-3 animate-fade-in"
                >
                  {multiple && <GripVertical className="w-4 h-4 text-muted-foreground shrink-0 cursor-grab" />}
                  <File className="w-5 h-5 text-primary shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{f.name}</p>
                    <p className="text-xs text-muted-foreground">{formatFileSize(f.size)}</p>
                  </div>
                  {multiple && (
                    <div className="flex gap-1">
                      <button onClick={(e) => { e.stopPropagation(); moveFile(i, i - 1); }} disabled={i === 0} className="w-6 h-6 rounded flex items-center justify-center hover:bg-background disabled:opacity-30"><ChevronUp className="w-3 h-3" /></button>
                      <button onClick={(e) => { e.stopPropagation(); moveFile(i, i + 1); }} disabled={i === files.length - 1} className="w-6 h-6 rounded flex items-center justify-center hover:bg-background disabled:opacity-30"><ChevronDown className="w-3 h-3" /></button>
                    </div>
                  )}
                  <button onClick={(e) => { e.stopPropagation(); removeFile(i); }} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-background text-muted-foreground hover:text-red-500"><X className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          )}

          {/* Options */}
          {options && files.length > 0 && (
            <div className="bg-card rounded-2xl border border-border p-5 space-y-4 animate-fade-in">
              <h3 className="text-sm font-semibold">Options</h3>
              {options.map((opt) => (
                <div key={opt.name}>
                  <label className="block text-sm font-medium mb-1.5">{opt.label}</label>
                  {opt.type === "text" && (
                    <input
                      type="text"
                      placeholder={opt.placeholder}
                      value={optionValues[opt.name] || ""}
                      onChange={(e) => setOptionValues((v) => ({ ...v, [opt.name]: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                    />
                  )}
                  {opt.type === "select" && (
                    <select
                      value={optionValues[opt.name] || opt.defaultValue || ""}
                      onChange={(e) => setOptionValues((v) => ({ ...v, [opt.name]: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                    >
                      {opt.choices?.map((c) => (
                        <option key={c.value} value={c.value}>{c.label}</option>
                      ))}
                    </select>
                  )}
                  {opt.type === "range" && (
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={opt.min || 0}
                        max={opt.max || 100}
                        value={optionValues[opt.name] || opt.defaultValue || "50"}
                        onChange={(e) => setOptionValues((v) => ({ ...v, [opt.name]: e.target.value }))}
                        className="flex-1 accent-primary"
                      />
                      <span className="text-sm font-medium w-12 text-right">{optionValues[opt.name] || opt.defaultValue || "50"}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Process Button */}
          {files.length > 0 && (
            <button
              onClick={handleProcess}
              className="w-full py-3.5 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary-dark transition-colors animate-fade-in flex items-center justify-center gap-2"
            >
              Process {multiple && files.length > 1 ? `${files.length} files` : "File"}
            </button>
          )}
        </div>
      )}

      {/* UPLOADING */}
      {status === "uploading" && (
        <div className="text-center py-16 animate-fade-in">
          <Loader2 className="w-12 h-12 text-primary mx-auto mb-4 animate-spin" />
          <p className="text-lg font-semibold">Uploading... {progress}%</p>
          <div className="w-64 h-2 bg-muted rounded-full mx-auto mt-6 overflow-hidden">
            <div className="h-full bg-primary rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {/* PROCESSING */}
      {status === "processing" && (
        <div className="text-center py-16 animate-fade-in">
          <Loader2 className="w-12 h-12 text-primary mx-auto mb-4 animate-spin" />
          <p className="text-lg font-semibold">Processing your file...</p>
          <p className="text-sm text-muted-foreground mt-1">This should only take a few seconds.</p>
          <div className="w-64 h-2 bg-muted rounded-full mx-auto mt-6 overflow-hidden">
            <div className="h-full bg-primary rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {/* SUCCESS */}
      {status === "success" && (
        <div className="text-center py-16 animate-fade-in">
          <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold mb-2">All done!</h3>
          <p className="text-muted-foreground mb-4">Your file is ready for download.</p>

          {slug === "compress-pdf" && originalSize > 0 && compressedSize > 0 && (
            <div className="bg-muted rounded-2xl p-5 max-w-sm mx-auto mb-6 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Original size</span>
                <span className="font-medium">{formatFileSize(originalSize)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Compressed size</span>
                <span className="font-medium">{formatFileSize(compressedSize)}</span>
              </div>
              <div className="border-t border-border pt-2 flex justify-between text-sm">
                <span className="text-muted-foreground">Saved</span>
                <span className={`font-semibold ${compressedSize < originalSize ? "text-emerald-600" : "text-amber-600"}`}>
                  {originalSize > compressedSize
                    ? `${Math.round(((originalSize - compressedSize) / originalSize) * 100)}%`
                    : "Already optimal"}
                </span>
              </div>
            </div>
          )}

          <div className="flex justify-center gap-3">
            <button
              onClick={downloadResult}
              className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-xl font-medium text-sm hover:bg-primary-dark transition-colors"
            >
              <Download className="w-4 h-4" /> Download
            </button>
            <button
              onClick={reset}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-muted text-foreground font-medium text-sm hover:bg-muted/80 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Process another
            </button>
          </div>
        </div>
      )}

      {/* ERROR */}
      {status === "error" && (
        <div className="text-center py-16 animate-fade-in">
          <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Something went wrong</h3>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">{error}</p>
          <button
            onClick={reset}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-muted text-foreground font-medium text-sm hover:bg-muted/80 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Try again
          </button>
        </div>
      )}

      {/* Privacy Notice */}
      <div className="mt-12 text-center text-xs text-muted-foreground">
        <p>Your files are processed securely and deleted automatically after processing.</p>
      </div>
    </div>
  );
}
