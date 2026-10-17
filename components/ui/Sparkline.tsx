"use client";

import React from "react";

export interface SparklineProps {
  data: number[];
  height?: number;
  strokeColor?: string;
  fillColor?: string;
  showPoints?: boolean;
  showGrid?: boolean;
  className?: string;
}

export const Sparkline: React.FC<SparklineProps> = ({
  data = [12, 19, 15, 27, 22, 34, 29, 45, 41, 58, 52, 65, 74],
  height = 140,
  strokeColor = "var(--primary)",
  fillColor = "rgba(47, 59, 255, 0.25)",
  showPoints = true,
  showGrid = true,
  className = "",
}) => {
  if (data.length < 2) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const width = 500;
  const paddingX = 16;
  const paddingY = 16;

  const stepX = (width - paddingX * 2) / (data.length - 1);

  const points = data.map((val, idx) => {
    const x = paddingX + idx * stepX;
    const y = height - paddingY - ((val - min) / range) * (height - paddingY * 2);
    return { x, y, val };
  });

  const pathD = points.reduce((acc, pt, idx) => {
    return idx === 0 ? `M ${pt.x} ${pt.y}` : `${acc} L ${pt.x} ${pt.y}`;
  }, "");

  const areaD = `${pathD} L ${points[points.length - 1]!.x} ${height - paddingY} L ${
    points[0]!.x
  } ${height - paddingY} Z`;

  return (
    <div
      className={`w-full border-2 border-ink dark:border-paper bg-paper dark:bg-[#0C0C10] p-2 relative overflow-hidden select-none ${className}`}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto block"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {/* Hard grid lines */}
        {showGrid && (
          <g stroke="rgba(12, 12, 16, 0.15)" strokeWidth="1" strokeDasharray="3 3">
            <line x1={paddingX} y1={paddingY} x2={width - paddingX} y2={paddingY} />
            <line
              x1={paddingX}
              y1={height / 2}
              x2={width - paddingX}
              y2={height / 2}
            />
            <line
              x1={paddingX}
              y1={height - paddingY}
              x2={width - paddingX}
              y2={height - paddingY}
            />
          </g>
        )}

        {/* Shaded Area */}
        <path d={areaD} fill={fillColor} />

        {/* Hard stroke line */}
        <path
          d={pathD}
          fill="none"
          stroke={strokeColor}
          strokeWidth="3"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />

        {/* Square / Diamond data points */}
        {showPoints &&
          points.map((pt, idx) => (
            <rect
              key={idx}
              x={pt.x - 3}
              y={pt.y - 3}
              width="6"
              height="6"
              fill="var(--hazard)"
              stroke="var(--ink)"
              strokeWidth="1.5"
            />
          ))}
      </svg>
    </div>
  );
};

export default Sparkline;
