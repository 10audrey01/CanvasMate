import React from "react";
import { motion } from "framer-motion";

export default function TaskCheckbox({
  task,
  isCompleted,
  onToggle,
  disabled = false,
}) {
  return (
    <div className="flex items-center">
      <input
        id={task._id}
        type="checkbox"
        className={`mr-4 transition-transform duration-200 ease-in-out transform scale-105 ${
          !disabled && "cursor-pointer"
        }`}
        checked={isCompleted}
        onChange={onToggle}
        disabled={disabled}
      />
      <motion.span
        animate={{
          opacity: isCompleted ? 0.5 : 1,
          x: isCompleted ? 5 : 0,
          color: isCompleted
            ? "rgba(244, 244, 244, 0.8)"
            : "rgb(255, 255, 255)",
        }}
        transition={{ duration: 0.1 }}
        style={{
          textDecoration: isCompleted ? "line-through" : "none",
        }}
        className="text-left mr-2 break-all"
      >
        {task.taskName ?? task.name}
      </motion.span>
    </div>
  );
}
