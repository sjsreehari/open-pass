"use client";

import React, { forwardRef } from "react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "hazard" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md" | "lg" | "icon";
  stepped?: boolean;
  shadow?: "none" | "normal" | "lg";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      stepped = false,
      shadow = "normal",
      className = "",
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const variantStyles = {
      primary:
        "bg-primary text-paper hover:bg-primary-hover border-3 border-ink active:bg-primary",
      hazard:
        "bg-hazard text-ink hover:bg-amber-300 border-3 border-ink active:bg-hazard font-black",
      secondary:
        "bg-paper text-ink hover:bg-white border-3 border-ink active:bg-paper",
      danger:
        "bg-status-revoked text-paper hover:bg-rose-600 border-3 border-ink active:bg-status-revoked",
      ghost:
        "bg-transparent text-ink dark:text-paper hover:bg-paper/40 border-3 border-transparent hover:border-ink",
    }[variant];

    const sizeStyles = {
      sm: "px-3 py-1 text-xs gap-1.5",
      md: "px-5 py-2 text-sm gap-2",
      lg: "px-7 py-3.5 text-base gap-2.5",
      icon: "p-2 w-10 h-10 flex items-center justify-center text-sm",
    }[size];

    const shadowStyles = {
      none: "",
      normal:
        "shadow-brutal-btn hover:translate-x-[-1px] hover:translate-y-[-1px] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none",
      lg: "shadow-brutal-lg hover:translate-x-[-2px] hover:translate-y-[-2px] active:translate-x-[6px] active:translate-y-[6px] active:shadow-none",
    }[shadow];

    return (
      <button
        ref={ref}
        disabled={disabled}
        className={`inline-flex items-center justify-center font-mono uppercase font-bold tracking-wider select-none transition-all cursor-pointer disabled:opacity-50 disabled:pointer-events-none disabled:shadow-none ${
          stepped ? "pixel-corners" : ""
        } ${variantStyles} ${sizeStyles} ${shadowStyles} ${className}`}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
