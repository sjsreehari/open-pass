"use client";

import React, { createContext, useContext, useState, useCallback, useId } from "react";

export interface DockedItem {
  id: string;
  title: string;
  restore: () => void;
}

interface WindowContextType {
  dockedItems: DockedItem[];
  dockWindow: (id: string, title: string, restore: () => void) => void;
  undockWindow: (id: string) => void;
}

const WindowContext = createContext<WindowContextType>({
  dockedItems: [],
  dockWindow: () => {},
  undockWindow: () => {},
});

export const WindowProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [dockedItems, setDockedItems] = useState<DockedItem[]>([]);

  const dockWindow = useCallback((id: string, title: string, restore: () => void) => {
    setDockedItems((prev) => {
      if (prev.some((item) => item.id === id)) return prev;
      return [...prev, { id, title, restore }];
    });
  }, []);

  const undockWindow = useCallback((id: string) => {
    setDockedItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return (
    <WindowContext.Provider value={{ dockedItems, dockWindow, undockWindow }}>
      {children}
    </WindowContext.Provider>
  );
};

export const useWindowContext = () => useContext(WindowContext);
