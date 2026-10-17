"use client";

import React, { createContext, useContext, useState, useCallback } from "react";

export interface ToastItem {
  id: string;
  message: string;
  variant?: "success" | "hazard" | "danger" | "info";
}

interface ToastContextType {
  showToast: (message: string, variant?: ToastItem["variant"]) => void;
}

const ToastContext = createContext<ToastContextType>({
  showToast: () => {},
});

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string, variant: ToastItem["variant"] = "success") => {
    const id = `${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, variant }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {/* Toast Notification Container */}
      <div
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2 pointer-events-none"
        aria-live="polite"
      >
        {toasts.map((toast) => {
          const variantClasses = {
            success: "bg-status-verified text-ink border-ink",
            hazard: "bg-hazard text-ink border-ink",
            danger: "bg-status-revoked text-paper border-ink",
            info: "bg-primary text-paper border-ink",
          }[toast.variant || "success"];

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto px-5 py-2.5 border-3 font-mono font-black text-xs sm:text-sm uppercase tracking-wider shadow-brutal-lg transition-transform animate-bounce ${variantClasses}`}
              role="alert"
            >
              {toast.message}
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
export default ToastProvider;
