"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "./Dialog";
import { Button } from "./Button";

export const KeyboardShortcutsModal: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let lastKey = "";
    let lastKeyTime = 0;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore inside inputs or textareas
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      const now = Date.now();

      // ? opens shortcuts
      if (e.key === "?") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
        return;
      }

      // 'g' then 'd' goes to dashboard
      if (lastKey === "g" && now - lastKeyTime < 800) {
        if (e.key === "d") {
          e.preventDefault();
          router.push("/dashboard");
          lastKey = "";
          return;
        }
        if (e.key === "h") {
          e.preventDefault();
          router.push("/");
          lastKey = "";
          return;
        }
        if (e.key === "e") {
          e.preventDefault();
          router.push("/docs");
          lastKey = "";
          return;
        }
      }

      lastKey = e.key.toLowerCase();
      lastKeyTime = now;
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [router]);

  return (
    <Dialog
      isOpen={isOpen}
      onClose={() => setIsOpen(false)}
      title="KEYBOARD SHORTCUTS"
      maxWidth="max-w-md"
      footer={
        <Button variant="hazard" size="sm" onClick={() => setIsOpen(false)}>
          GOT IT (ESC)
        </Button>
      }
    >
      <div className="space-y-3 font-mono text-xs text-ink">
        <div className="flex items-center justify-between py-1 border-b border-ink/20">
          <span>Show this shortcuts modal</span>
          <kbd className="px-2 py-0.5 border-2 border-ink bg-hazard font-bold">?</kbd>
        </div>
        <div className="flex items-center justify-between py-1 border-b border-ink/20">
          <span>Go to Dashboard</span>
          <div className="flex gap-1">
            <kbd className="px-1.5 py-0.5 border-2 border-ink bg-paper font-bold">G</kbd>
            <span>then</span>
            <kbd className="px-1.5 py-0.5 border-2 border-ink bg-paper font-bold">D</kbd>
          </div>
        </div>
        <div className="flex items-center justify-between py-1 border-b border-ink/20">
          <span>Go to Home</span>
          <div className="flex gap-1">
            <kbd className="px-1.5 py-0.5 border-2 border-ink bg-paper font-bold">G</kbd>
            <span>then</span>
            <kbd className="px-1.5 py-0.5 border-2 border-ink bg-paper font-bold">H</kbd>
          </div>
        </div>
        <div className="flex items-center justify-between py-1 border-b border-ink/20">
          <span>Go to Documentation</span>
          <div className="flex gap-1">
            <kbd className="px-1.5 py-0.5 border-2 border-ink bg-paper font-bold">G</kbd>
            <span>then</span>
            <kbd className="px-1.5 py-0.5 border-2 border-ink bg-paper font-bold">E</kbd>
          </div>
        </div>
        <div className="flex items-center justify-between py-1">
          <span>Close any active modal</span>
          <kbd className="px-2 py-0.5 border-2 border-ink bg-paper font-bold">ESC</kbd>
        </div>
      </div>
    </Dialog>
  );
};

export default KeyboardShortcutsModal;
