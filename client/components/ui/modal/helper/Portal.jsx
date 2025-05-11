"use client";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";

export default function Portal({ children, isOpen }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // if (!isOpen || !mounted) return null;

  return createPortal(
    // <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-10">
    //   {children}
    // </div>,

    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 flex items-center justify-center bg-black/50 z-10"
    >
      {children}
    </motion.div>,
    document.body
  );
}

{
  /* <motion.div
initial={{ opacity: 0 }}
// animate={{ opacity: 1 }}
exit={{ opacity: 0 }}
transition={{ duration: 0.2 }}
className="fixed inset-0 flex items-center justify-center bg-black/50 z-10"
>
{children}
</motion.div>, */
}
