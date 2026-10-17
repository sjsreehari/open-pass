"use client";

import React, { useState, useId, useEffect, useRef } from "react";
import { useWindowContext } from "./WindowContext";

export interface WindowProps {
  title: React.ReactNode;
  id?: string;
  controls?: boolean;
  expandable?: boolean;
  minimizable?: boolean;
  closeable?: boolean;
  stepped?: boolean;
  dashed?: boolean;
  headerBg?: string;
  bodyBg?: string;
  titleIcon?: React.ReactNode;
  headerActions?: React.ReactNode;
  shadow?: "sm" | "normal" | "lg" | "none";
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}

export const Window: React.FC<WindowProps> = ({
  title,
  id: explicitId,
  controls = true,
  expandable = true,
  minimizable = true,
  closeable = true,
  stepped = false,
  dashed = false,
  headerBg = "bg-paper dark:bg-ink",
  bodyBg = "bg-paper dark:bg-[#16161E]",
  titleIcon,
  headerActions,
  shadow = "lg",
  className = "",
  bodyClassName = "",
  children,
}) => {
  const generatedId = useId();
  const windowId = explicitId || generatedId;
  const { dockWindow, undockWindow } = useWindowContext();

  const [isMinimized, setIsMinimized] = useState(false);
  const [isDocked, setIsDocked] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);

  const shadowClasses = {
    none: "",
    sm: "shadow-brutal-sm",
    normal: "shadow-brutal",
    lg: "shadow-brutal-lg",
  }[shadow];

  // Title string for dock badge
  const titleString = typeof title === "string" ? title : "Window";

  const handleClose = () => {
    setIsDocked(true);
    dockWindow(windowId, titleString, () => setIsDocked(false));
  };

  const handleToggleMinimize = () => {
    setIsMinimized((prev) => !prev);
  };

  const handleToggleExpand = () => {
    setIsExpanded((prev) => !prev);
  };

  // Keyboard accessibility for fullscreen modal (ESC to close, focus trapping)
  useEffect(() => {
    if (!isExpanded) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsExpanded(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isExpanded]);

  if (isDocked) {
    return null;
  }

  const borderStyle = dashed
    ? "border-3 border-dashed border-ink dark:border-paper"
    : "border-3 border-solid border-ink dark:border-paper";

  const windowContent = (
    <div
      className={`relative flex flex-col ${borderStyle} ${shadowClasses} ${
        stepped ? "pixel-corners" : ""
      } ${className}`}
    >
      {/* ─── Title Bar ──────────────────────────────────────────────────────── */}
      <header
        className={`flex items-center justify-between px-3 py-2 border-b-3 border-ink dark:border-paper select-none ${headerBg}`}
      >
        {/* Left: Window Controls + Title */}
        <div className="flex items-center gap-2.5 overflow-hidden">
          {controls && (
            <div className="flex items-center gap-1.5 shrink-0" role="toolbar" aria-label="Window controls">
              {/* Circle control (status/noop) */}
              <button
                type="button"
                className="w-3 h-3 rounded-full border-2 border-ink dark:border-paper bg-hazard hover:opacity-80 transition-opacity cursor-default"
                aria-label="Window status indicator"
                tabIndex={-1}
              />
              {/* Square control (minimize/expand body) */}
              {minimizable && (
                <button
                  type="button"
                  onClick={handleToggleMinimize}
                  className="w-3 h-3 border-2 border-ink dark:border-paper bg-paper dark:bg-ink hover:bg-hazard transition-colors cursor-pointer flex items-center justify-center text-[8px] font-mono leading-none"
                  title={isMinimized ? "Expand window body" : "Minimize window body"}
                  aria-label={isMinimized ? "Expand window body" : "Minimize window body"}
                >
                  {isMinimized ? "+" : "−"}
                </button>
              )}
              {/* X control (dock) */}
              {closeable && (
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-3 h-3 border-2 border-ink dark:border-paper bg-status-revoked hover:opacity-80 transition-opacity cursor-pointer flex items-center justify-center text-[8px] font-mono text-paper font-black leading-none"
                  title="Collapse to dock strip"
                  aria-label="Collapse to dock strip"
                >
                  ✕
                </button>
              )}
            </div>
          )}

          {titleIcon && <span className="shrink-0 text-ink dark:text-paper">{titleIcon}</span>}

          <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-ink dark:text-paper truncate">
            {title}
          </h2>
        </div>

        {/* Right: Expand Icon + Custom Header Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {headerActions}

          {expandable && (
            <button
              type="button"
              onClick={handleToggleExpand}
              className="p-1 hover:bg-hazard border border-transparent hover:border-ink text-ink dark:text-paper font-mono text-xs font-bold transition-all cursor-pointer"
              title={isExpanded ? "Exit fullscreen" : "Expand to fullscreen modal"}
              aria-label={isExpanded ? "Exit fullscreen" : "Expand to fullscreen modal"}
            >
              {isExpanded ? "↙" : "↗"}
            </button>
          )}
        </div>
      </header>

      {/* ─── Window Body ────────────────────────────────────────────────────── */}
      {!isMinimized && (
        <div className={`p-4 text-ink dark:text-paper overflow-hidden ${bodyBg} ${bodyClassName}`}>
          {children}
        </div>
      )}
    </div>
  );

  if (isExpanded) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-ink/75 backdrop-blur-none"
        role="dialog"
        aria-modal="true"
        ref={modalRef}
      >
        <div className="w-full h-full max-w-6xl max-h-[92vh] flex flex-col bg-paper text-ink border-3 border-ink shadow-brutal-xl overflow-hidden">
          {windowContent}
        </div>
      </div>
    );
  }

  return windowContent;
};

export default Window;
