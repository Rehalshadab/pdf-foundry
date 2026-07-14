"use client";

import { useState, useCallback } from "react";
import FileUpload from "./FileUpload";
import { ToolConfig } from "@/lib/tools-config";
import { downloadBlob, formatFileSize } from "@/lib/utils";
import { ArrowLeft, Download, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import Link from "next/link";

type Status = "idle" | "processing" | "done" | "error";

interface ToolPageProps {
  tool: ToolConfig;
  processFn: (files: File[], options?: Record<string, string>) => Promise<Blob>;
  outputFilename?: string;
  options?: { label: string; name: string; type: "text" | "select"; placeholder?: string; choices?: string[]; defaultValue?: string }[];
}

export default function ToolPage({ tool, processFn, outputFilename, options }: ToolPageProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [optionValues, setOptionValues] = useState<Record<string, string>>(
    options?.reduce((acc, o) => ({ ...acc, [o.name]: o.defaultValue || "" }), {}) || {}
  );

  const handleProcess = useCallback(async () => {
    if (files.length === 0) return;
    setStatus("processing");
    setProgress(0);
    setError("");

    try {
      const pInterval = setInterval(() => {
        setProgress((p) => Math.min(p + 10, 90));
      }, 200);

      const blob = await processFn(files, optionValues);

      clearInterval(pInterval);
      setProgress(100);
      setStatus("done");

      const ext = outputFilename?.split(".").pop() || "pdf";
      downloadBlob(blob, outputFilename || `output.${ext}`);
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  }, [files, processFn, optionValues, outputFilename]);

  const reset = () => {
    setStatus("idle");
    setFiles([]);
    setProgress(0);
    setError("");
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Tools
      </Link>

      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold">{tool.name}</h1>
        <p className="text-muted-foreground mt-2">{tool.description}</p>
      </div>

      {status === "idle" && (
        <div className="space-y-6 animate-fade-in">
          <FileUpload
            accept={tool.accept}
            multiple={tool.multiple}
            maxFiles={tool.maxFiles}
            onFiles={setFiles}
          />

          {options && files.length > 0 && (
            <div className="bg-card rounded-2xl border border-border p-5 space-y-4">
              {options.map((opt) => (
                <div key={opt.name}>
                  <label className="block text-sm font-medium mb-1.5">{opt.label}</label>
                  {opt.type === "text" ? (
                    <input
                      type="text"
                      placeholder={opt.placeholder}
                      value={optionValues[opt.name] || ""}
                      onChange={(e) => setOptionValues((v) => ({ ...v, [opt.name]: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                    />
                  ) : (
                    <select
                      value={optionValues[opt.name] || ""}
                      onChange={(e) => setOptionValues((v) => ({ ...v, [opt.name]: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                    >
                      {opt.choices?.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  )}
                </div>
              ))}
            </div>
          )}

          {files.length > 0 && (
            <button
              onClick={handleProcess}
              className="w-full py-3.5 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary-dark transition-colors animate-fade-in flex items-center justify-center gap-2"
            >
              Process {files.length > 1 ? `${files.length} files` : "File"}
            </button>
          )}
        </div>
      )}

      {status === "processing" && (
        <div className="text-center py-16 animate-fade-in">
          <Loader2 className="w-12 h-12 text-primary mx-auto mb-4 animate-spin" />
          <p className="text-lg font-semibold">Processing your file...</p>
          <p className="text-sm text-muted-foreground mt-1">This should only take a few seconds.</p>
          <div className="w-64 h-2 bg-muted rounded-full mx-auto mt-6 overflow-hidden">
            <div className="h-full bg-primary rounded-full progress-bar" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {status === "done" && (
        <div className="text-center py-16 animate-fade-in">
          <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold mb-2">All done!</h3>
          <p className="text-muted-foreground mb-6">Your file has been downloaded.</p>
          <button
            onClick={reset}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-muted text-foreground font-medium text-sm hover:bg-muted/80 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Process another file
          </button>
        </div>
      )}

      {status === "error" && (
        <div className="text-center py-16 animate-fade-in">
          <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Something went wrong</h3>
          <p className="text-muted-foreground mb-6">{error}</p>
          <button
            onClick={reset}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-muted text-foreground font-medium text-sm hover:bg-muted/80 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Try again
          </button>
        </div>
      )}

      <div className="mt-12 text-center text-xs text-muted-foreground">
        <p>Your files are processed in your browser and never uploaded to our servers.</p>
        <p>All files are automatically deleted after 1 hour.</p>
      </div>
    </div>
  );
}
