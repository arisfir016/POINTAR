"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { LIMITS } from "@/lib/documents/limits";

const ACCEPTED_EXTENSIONS = [
  "pdf",
  "docx",
  "pptx",
  "txt",
  "md",
  "js",
  "jsx",
  "ts",
  "tsx",
  "py",
  "java",
  "c",
  "cpp",
  "h",
  "cs",
  "php",
  "go",
  "rb",
  "rs",
  "kt",
  "swift",
  "sql",
  "html",
  "css",
  "dart",
] as const;

const ACCEPT_ATTR = ACCEPTED_EXTENSIONS.map((ext) => `.${ext}`).join(",");

type DropzoneProps = {
  file: File | null;
  onFile: (file: File) => void;
  onReject: (code: "UNSUPPORTED_TYPE" | "FILE_TOO_LARGE") => void;
  onClear: () => void;
};

export function Dropzone({ file, onFile, onReject, onClear }: DropzoneProps) {
  const [isDragOver, setIsDragOver] = React.useState(false);
  const [multiFileNotice, setMultiFileNotice] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    const prevent = (e: DragEvent) => {
      e.preventDefault();
    };
    window.addEventListener("dragover", prevent);
    window.addEventListener("drop", prevent);
    return () => {
      window.removeEventListener("dragover", prevent);
      window.removeEventListener("drop", prevent);
    };
  }, []);

  const handleFiles = React.useCallback(
    (files: FileList) => {
      if (files.length === 0) return;
      if (files.length > 1) {
        setMultiFileNotice("Lebih dari satu file dipilih. Hanya file pertama yang dipakai.");
      } else {
        setMultiFileNotice(null);
      }
      const first = files.item(0);
      if (!first) return;
      const ext = first.name.split(".").pop()?.toLowerCase() ?? "";
      if (!(ACCEPTED_EXTENSIONS as readonly string[]).includes(ext)) {
        onReject("UNSUPPORTED_TYPE");
        return;
      }
      if (first.size > LIMITS.maxFileBytes) {
        onReject("FILE_TOO_LARGE");
        return;
      }
      onFile(first);
    },
    [onFile, onReject]
  );

  const handleDrop = React.useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragOver(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const handleInputChange = React.useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files) handleFiles(files);
      e.target.value = "";
    },
    [handleFiles]
  );

  const openFileDialog = React.useCallback(() => {
    inputRef.current?.click();
  }, []);

  return (
    <div className="flex flex-col gap-4">
      {/* Drag-and-drop target. Interactive control (button) lives outside
          to avoid nested-interactive and label-content-name-mismatch a11y issues. */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        className={cn(
          "flex min-h-32 w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors",
          isDragOver
            ? "border-primary bg-primary/10"
            : "border-input"
        )}
      >
        <p className="text-sm text-muted-foreground">
          Tarik file ke sini atau pilih file. PDF, DOCX, PPTX, TXT, Markdown,
          atau source code, maksimal 10 MB.
        </p>
      </div>

      <Button
        size="sm"
        variant="outline"
        type="button"
        onClick={openFileDialog}
      >
        Pilih file
      </Button>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_ATTR}
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
        onChange={handleInputChange}
      />

      {multiFileNotice && (
        <p role="status" className="text-sm text-warning">
          {multiFileNotice}
        </p>
      )}

      {file && (
        <div className="flex items-center justify-between rounded-lg border border-border bg-muted px-3 py-2 text-sm">
          <div className="flex flex-col gap-0.5">
            <span className="font-medium text-foreground">{file.name}</span>
            <span className="text-muted-foreground">{formatFileSize(file.size)}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={onClear} type="button">
            Ganti file
          </Button>
        </div>
      )}
    </div>
  );
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export { ACCEPTED_EXTENSIONS };