"use client";

import React, { useState, useRef } from "react";
import { useToast } from "./Toast";

export interface DropZoneProps {
  onFileLoaded?: (data: unknown, fileName: string) => void;
  className?: string;
}

export const DropZone: React.FC<DropZoneProps> = ({
  onFileLoaded,
  className = "",
}) => {
  const { showToast } = useToast();
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = (file: File) => {
    if (!file.name.endsWith(".json")) {
      showToast("PLEASE DROP A .JSON FILE", "hazard");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const parsed = JSON.parse(text);
        setFileName(file.name);
        showToast(`LOADED: ${file.name}`, "success");
        onFileLoaded?.(parsed, file.name);
      } catch {
        showToast("INVALID JSON FORMAT", "danger");
      }
    };
    reader.readAsText(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      processFile(file);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
      className={`border-3 border-dashed transition-all cursor-pointer p-6 sm:p-8 text-center flex flex-col items-center justify-center select-none ${
        isDragging
          ? "border-primary bg-primary/10 shadow-brutal-lg"
          : "border-ink dark:border-paper bg-paper dark:bg-[#16161E] hover:bg-hazard/20"
      } ${className}`}
      role="button"
      tabIndex={0}
      aria-label="Drag and drop a badge JSON file or click to browse"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          fileInputRef.current?.click();
        }
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={handleFileInputChange}
      />

      {/* Retro File Icon */}
      <div className="w-12 h-14 border-3 border-ink dark:border-paper bg-paper dark:bg-ink mb-3 relative flex items-center justify-center shadow-brutal-sm">
        <div className="absolute top-0 right-0 w-3 h-3 bg-hazard border-l-2 border-b-2 border-ink dark:border-paper" />
        <span className="font-mono text-xs font-black text-ink dark:text-paper">JSON</span>
      </div>

      <div className="space-y-1">
        <p className="font-mono text-xs sm:text-sm font-black uppercase tracking-wider text-ink dark:text-paper">
          {fileName ? `ACTIVE: ${fileName}` : "DRAG & DROP A BADGE JSON HERE"}
        </p>
        <p className="font-mono text-[11px] text-ink/75 dark:text-paper/75 uppercase tracking-wide">
          {fileName ? "Click to drop another file" : "or click to browse local files"}
        </p>
      </div>

      <div className="mt-4 px-2.5 py-1 bg-hazard border-2 border-ink text-ink font-mono text-[10px] font-black uppercase tracking-widest">
        OFFLINE BROWSER AUDIT
      </div>
    </div>
  );
};

export default DropZone;
