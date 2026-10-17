"use client";

import React from "react";
import Link from "next/link";

export interface TabItem {
  id: string;
  label: string;
  href?: string;
  badge?: string | number;
  icon?: React.ReactNode;
}

export interface TabNavProps {
  tabs: TabItem[];
  activeId: string;
  onChange?: (id: string) => void;
  className?: string;
  size?: "sm" | "md";
}

export const TabNav: React.FC<TabNavProps> = ({
  tabs,
  activeId,
  onChange,
  className = "",
  size = "md",
}) => {
  const sizeClasses = size === "sm" ? "px-2.5 py-1 text-xs" : "px-4 py-2 text-xs sm:text-sm";

  return (
    <nav
      className={`inline-flex items-center border-3 border-ink bg-paper p-1 shadow-brutal-sm ${className}`}
      role="tablist"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeId;
        const baseClass = `flex items-center gap-2 font-mono uppercase font-bold tracking-wider transition-colors select-none ${sizeClasses} ${
          isActive
            ? "bg-ink text-paper shadow-none"
            : "text-ink hover:bg-hazard hover:text-ink cursor-pointer"
        }`;

        if (tab.href) {
          return (
            <Link
              key={tab.id}
              href={tab.href}
              role="tab"
              aria-selected={isActive}
              className={baseClass}
            >
              {tab.icon && <span>{tab.icon}</span>}
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={`px-1.5 py-0.2 text-[10px] font-black border border-current ${
                    isActive ? "bg-hazard text-ink" : "bg-ink text-paper"
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </Link>
          );
        }

        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange?.(tab.id)}
            className={baseClass}
          >
            {tab.icon && <span>{tab.icon}</span>}
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span
                className={`px-1.5 py-0.2 text-[10px] font-black border border-current ${
                  isActive ? "bg-hazard text-ink" : "bg-ink text-paper"
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
};

export default TabNav;
