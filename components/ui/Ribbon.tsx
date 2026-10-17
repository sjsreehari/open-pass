"use client";

import React from "react";

export interface RibbonProps {
  items: React.ReactNode[];
  separator?: React.ReactNode;
  direction?: "left" | "right";
  speed?: number; // duration in seconds
  tilt?: number; // degrees, e.g. -2.5 or 3
  bg?: string;
  border?: boolean;
  pauseOnHover?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export const Ribbon: React.FC<RibbonProps> = ({
  items,
  separator = "✦",
  direction = "left",
  speed = 24,
  tilt = 0,
  bg = "bg-hazard text-ink",
  border = true,
  pauseOnHover = true,
  className = "",
  style,
}) => {
  const tiltStyle: React.CSSProperties = tilt
    ? {
        transform: `rotate(${tilt}deg)`,
        transformOrigin: "center center",
      }
    : {};

  const animationClass =
    direction === "left" ? "animate-marquee-left" : "animate-marquee-right";

  const renderContent = (isAriaHidden = false) => (
    <div
      className={`flex items-center shrink-0 ${animationClass}`}
      style={{ animationDuration: `${speed}s` }}
      aria-hidden={isAriaHidden}
    >
      {items.map((item, idx) => (
        <span key={idx} className="inline-flex items-center gap-4 px-4 whitespace-nowrap">
          <span className="font-mono text-xs sm:text-sm font-black uppercase tracking-widest">
            {item}
          </span>
          <span className="text-xs opacity-75 select-none" aria-hidden="true">
            {separator}
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      className={`relative w-full overflow-hidden select-none py-2.5 ${
        border ? "border-y-3 border-ink" : ""
      } ${bg} ${pauseOnHover ? "marquee-pause" : ""} ${className}`}
      style={{ ...tiltStyle, ...style }}
      role="region"
      aria-label="Announcement ticker"
    >
      <div className="flex w-max">
        {/* Real content accessible to screen readers */}
        {renderContent(false)}
        {/* Duplicate seamless loop item hidden from screen readers */}
        {renderContent(true)}
        {renderContent(true)}
      </div>
    </div>
  );
};

export default Ribbon;
