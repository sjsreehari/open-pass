"use client";

import React from "react";

export type VerificationState =
  | "verified"
  | "unchecked"
  | "pending"
  | "revoked"
  | "tampered"
  | "could_not_recheck";

export interface StatusIndicatorProps {
  status: VerificationState;
  label?: string;
  size?: "sm" | "md" | "lg";
  variant?: "badge" | "pill" | "row";
  className?: string;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  status,
  label,
  size = "md",
  variant = "badge",
  className = "",
}) => {
  const configs: Record<
    VerificationState,
    {
      defaultLabel: string;
      bg: string;
      text: string;
      borderColor: string;
      icon: string;
    }
  > = {
    verified: {
      defaultLabel: "VERIFIED",
      bg: "bg-status-verified",
      text: "text-ink",
      borderColor: "border-ink",
      icon: "✓",
    },
    unchecked: {
      defaultLabel: "UNCHECKED",
      bg: "bg-hazard",
      text: "text-ink",
      borderColor: "border-ink",
      icon: "◷",
    },
    pending: {
      defaultLabel: "PENDING",
      bg: "bg-hazard",
      text: "text-ink",
      borderColor: "border-ink",
      icon: "◷",
    },
    could_not_recheck: {
      defaultLabel: "DEFERRED",
      bg: "bg-hazard",
      text: "text-ink",
      borderColor: "border-ink",
      icon: "!",
    },
    revoked: {
      defaultLabel: "REVOKED",
      bg: "bg-status-revoked",
      text: "text-paper",
      borderColor: "border-ink",
      icon: "✕",
    },
    tampered: {
      defaultLabel: "TAMPERED",
      bg: "bg-status-revoked",
      text: "text-paper",
      borderColor: "border-ink",
      icon: "⚠",
    },
  };

  const config = configs[status] || configs.unchecked;
  const displayLabel = label || config.defaultLabel;

  const sizeClasses = {
    sm: "px-2 py-0.5 text-[10px] gap-1",
    md: "px-3 py-1 text-xs gap-1.5",
    lg: "px-4 py-2 text-sm gap-2 font-black",
  }[size];

  if (variant === "row") {
    return (
      <div className={`flex items-center gap-3 font-mono ${className}`}>
        <span
          className={`w-5 h-5 flex items-center justify-center font-black text-xs border-2 border-ink ${config.bg} ${config.text}`}
          aria-hidden="true"
        >
          {config.icon}
        </span>
        <span className="font-bold text-xs uppercase tracking-wider text-ink dark:text-paper">
          {displayLabel}
        </span>
      </div>
    );
  }

  return (
    <span
      className={`inline-flex items-center font-mono uppercase font-black tracking-wider border-2 ${
        config.borderColor
      } ${config.bg} ${config.text} ${sizeClasses} ${
        variant === "badge" ? "shadow-brutal-sm" : ""
      } ${className}`}
      role="status"
    >
      <span className="font-black" aria-hidden="true">
        {config.icon}
      </span>
      <span>{displayLabel}</span>
    </span>
  );
};

export default StatusIndicator;
