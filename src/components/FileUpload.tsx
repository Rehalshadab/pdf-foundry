"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, File, X, CloudUpload } from "lucide-react";
import { formatFileSize } from "@/lib/utils";

interface FileUploadProps {
  accept: string;
  multiple?: boolean;
  maxFiles?: number;
  onFiles: (files: File[]) => void;
}

export default function FileUpload({ accept, multiple = false, maxFiles = 20, onFiles }: FileUploadProps) {
  const [files, setFiles] = useState<File[]>([]);

  const onDrop = useCallback(
    (accepted: File[]) => {
      const limited = accepted.slice(0, maxFiles);
      setFiles(limited);
      onFiles(limited);
    },
    [maxFiles, onFiles]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: accept.split(",").reduce((acc, ext) => {
      const mime: Record<string, string[]> = {
        ".pdf": ["application/pdf"],
        ".jpg": ["image/jpeg"],
        ".jpeg": ["image/jpeg"],
        ".png": ["image/png"],
        ".webp": ["image/webp"],
        ".doc": ["application/msword"],
        ".docx": ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
        ".xls": ["application/vnd.ms-excel"],
        ".xlsx": ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
        ".csv": ["text/csv"],
        ".ppt": ["application/vnd.ms-powerpoint"],
        ".pptx": ["application/vnd.openxmlformats-officedocument.presentationml.presentation"],
      };
      ext.split(",").forEach((e) => {
        const trimmed = e.trim();
        if (mime[trimmed]) acc[trimmed] = mime[trimmed];
      });
      return acc;
    }, {} as Record<string, string[]>),
    multiple,
    maxFiles,
  });

  const removeFile = (index: number) => {
    const updated = files.filter((_, i) => i !== index);
    setFiles(updated);
    onFiles(updated);
  };

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={`drop-zone rounded-2xl p-8 sm:p-12 text-center cursor-pointer transition-all ${
          isDragActive ? "drag-over" : ""
        }`}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-4">
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-colors ${
            isDragActive ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
          }`}>
            {isDragActive ? <CloudUpload className="w-8 h-8" /> : <Upload className="w-8 h-8" />}
          </div>
          <div>
            <p className="text-lg font-semibold">
              {isDragActive ? "Drop your files here" : "Drag & drop your files here"}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              or click to browse &middot; Max {formatFileSize(50 * 1024 * 1024)}
            </p>
          </div>
        </div>
      </div>

      {files.length > 0 && (
        <div className="mt-4 space-y-2">
          {files.map((f, i) => (
            <div key={i} className="flex items-center gap-3 bg-muted rounded-xl px-4 py-3 animate-fade-in">
              <File className="w-5 h-5 text-primary shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{f.name}</p>
                <p className="text-xs text-muted-foreground">{formatFileSize(f.size)}</p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeFile(i);
                }}
                className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-background transition-colors text-muted-foreground hover:text-red-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
