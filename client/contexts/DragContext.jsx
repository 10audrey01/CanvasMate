"use client";
import { createContext, useContext, useRef } from "react";

const DragContext = createContext(null);

export function DragProvider({ children }) {
  const isDragging = useRef(false);
  return (
    <DragContext.Provider value={{ isDragging }}>
      {children}
    </DragContext.Provider>
  );
}

export function useDragContext() {
  const context = useContext(DragContext);
  if (!context) {
    throw new Error("useDragContext must be used within a DragProvider");
  }
  return context;
}
