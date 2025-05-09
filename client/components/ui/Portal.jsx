"use client";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";

export default function Portal({ children, isOpen }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-10">
      {children}
    </div>,
    document.body
  );
}
