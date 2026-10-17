"use client";

import React from "react";
import { useWindowContext } from "./WindowContext";

export const DockBar: React.FC = () => {
  const { dockedItems, undockWindow } = useWindowContext();

  if (dockedItems.length === 0) return null;

  return (
    <aside
      className="fixed bottom-4 right-4 z-50 flex items-center gap-2 p-2 bg-paper text-ink border-3 border-ink shadow-brutal-lg max-w-[90vw] overflow-x-auto"
      aria-label="Minimized Windows Dock"
    >
      <div className="flex items-center gap-1.5 px-2 py-1 bg-hazard border-2 border-ink text-ink font-mono text-xs font-bold uppercase tracking-wider select-none">
        <span>⚡ DOCK</span>
        <span className="px-1 bg-ink text-hazard text-[10px]">{dockedItems.length}</span>
      </div>

      <div className="flex items-center gap-2">
        {dockedItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              item.restore();
              undockWindow(item.id);
            }}
            className="flex items-center gap-2 px-3 py-1 bg-paper hover:bg-hazard border-2 border-ink text-xs font-mono font-bold tracking-tight shadow-brutal-sm hover:translate-x-[-1px] hover:translate-y-[-1px] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all cursor-pointer"
            title={`Restore ${item.title}`}
          >
            <span className="truncate max-w-[120px]">{item.title}</span>
            <span className="text-[10px] text-primary font-bold">▲</span>
          </button>
        ))}
      </div>
    </aside>
  );
};

export default DockBar;
