"use client";

import React, { useEffect, useRef } from "react";

export interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: string;
}

export const Dialog: React.FC<DialogProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  maxWidth = "max-w-lg",
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      previousFocus.current = document.activeElement as HTMLElement;
      // Focus the dialog
      dialogRef.current?.focus();

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          onClose();
        }
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => {
        window.removeEventListener("keydown", handleKeyDown);
        previousFocus.current?.focus();
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className={`w-full ${maxWidth} bg-paper text-ink border-3 border-ink shadow-brutal-xl overflow-hidden animate-in fade-in zoom-in-95 duration-100 outline-none`}
      >
        {/* Title Bar */}
        <header className="flex items-center justify-between px-4 py-2.5 bg-hazard border-b-3 border-ink select-none">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-ink inline-block" />
            <h2 id="dialog-title" className="font-mono text-xs sm:text-sm font-black uppercase tracking-wider text-ink">
              {title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-5 h-5 flex items-center justify-center border-2 border-ink bg-status-revoked text-paper text-xs font-mono font-black hover:opacity-85 transition-opacity cursor-pointer"
            aria-label="Close dialog"
          >
            ✕
          </button>
        </header>

        {/* Content Body */}
        <div className="p-6 text-ink space-y-4">
          {children}
        </div>

        {/* Optional Footer */}
        {footer && (
          <footer className="px-6 py-3 border-t-3 border-ink bg-paper flex items-center justify-end gap-3">
            {footer}
          </footer>
        )}
      </div>
    </div>
  );
};

export default Dialog;
