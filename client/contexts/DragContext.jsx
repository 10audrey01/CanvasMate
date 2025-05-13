"use client";
import { createContext, useContext, useRef } from "react";

// React context to share drag-related state
// This is needed to prevent floating of some components with layout enabled, when dragging task lists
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
