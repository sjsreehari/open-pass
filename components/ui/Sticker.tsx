"use client";

import React from "react";

export interface StickerProps {
  children?: React.ReactNode;
  variant?: "tag" | "stamp" | "hazard" | "folded" | "crosshair";
  color?: "hazard" | "ink" | "paper" | "primary" | "verified" | "revoked";
  rotate?: number;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export const Sticker: React.FC<StickerProps> = ({
  children,
  variant = "tag",
  color = "hazard",
  rotate = 0,
  size = "md",
  className = "",
}) => {
  const colorStyles = {
    hazard: "bg-hazard text-ink border-ink",
    ink: "bg-ink text-paper border-paper",
    paper: "bg-paper text-ink border-ink",
    primary: "bg-primary text-paper border-ink",
    verified: "bg-status-verified text-ink border-ink",
    revoked: "bg-status-revoked text-paper border-ink",
  }[color];

  const sizeStyles = {
    sm: "px-2 py-0.5 text-[10px]",
    md: "px-3 py-1 text-xs",
    lg: "px-4 py-2 text-sm font-black",
  }[size];

  const rotationStyle = rotate ? { transform: `rotate(${rotate}deg)` } : {};

  if (variant === "stamp") {
    return (
      <div
        className={`inline-block font-mono uppercase font-black tracking-widest border-3 border-dashed px-3 py-1 select-none shadow-brutal-sm ${colorStyles} ${sizeStyles} ${className}`}
        style={rotationStyle}
      >
        {children}
      </div>
    );
  }

  if (variant === "hazard") {
    return (
      <div
        className={`inline-flex items-center gap-2 border-3 font-mono uppercase font-black tracking-wider select-none shadow-brutal-sm ${colorStyles} ${sizeStyles} ${className}`}
        style={rotationStyle}
      >
        <span className="text-sm">⚠</span>
        <span>{children}</span>
      </div>
    );
  }

  if (variant === "crosshair") {
    return (
      <span className="inline-flex items-center justify-center font-mono text-ink dark:text-paper font-black text-xs select-none opacity-80" aria-hidden="true">
        ⌖
      </span>
    );
  }

  return (
    <div
      className={`inline-block border-2 font-mono uppercase font-bold tracking-wider select-none shadow-brutal-sm ${colorStyles} ${sizeStyles} ${className}`}
      style={rotationStyle}
    >
      {children}
    </div>
  );
};

export default Sticker;
