"use client";

import { useDragContext } from "@/contexts/DragContext";
import formatDate from "@/lib/formatDate";
import { CalendarClock, ChevronRight } from "lucide-react";
import CanvasLogo from "@/components/ui/CanvasLogo";
import SubtaskModal from "@/components/ui/SubtaskSection";
import { useState } from "react";
import Badge from "@/components/ui/Badge";
import { motion } from "framer-motion";

export default function CanvasTask({ task, list }) {
  const { isDragging } = useDragContext();
  const [isSubtaskSectionOpen, setIsSubtaskSectionOpen] = useState(false);

  const toggleSubtaskSection = () => {
    setIsSubtaskSectionOpen((prev) => !prev);
  };

  return (
    <motion.div
      layout={!isDragging.current}
      whileHover={{ backgroundColor: "rgba(255, 255, 255, 0.2)" }}
      className="flex flex-col  px-2 pb-2 mb-4 rounded-sm"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <input
            id={task._id}
            type="checkbox"
            className="mr-4"
            checked={task.completed}
            disabled
          />
          <span
            className={
              task.completed
                ? "line-through text-gray-500 text-left mr-2"
                : "text-left mr-2"
            }
          >
            {task.taskName}
          </span>
        </div>
        <div className="flex items-center gap-2 mx-2">
          <motion.button
            layout={!isDragging.current}
            initial={false}
            onClick={toggleSubtaskSection}
            className="text-sm text-blue-400 flex items-center cursor-pointer"
            whileHover={{ color: "#3b82f6" }} // Tailwind blue-500
            transition={{ duration: 0.3 }}
          >
            <motion.div
              initial={false}
              animate={{ rotate: isSubtaskSectionOpen ? 90 : 0 }}
              transition={{
                duration: 0.3,
              }}
            >
              <ChevronRight size={18} />
            </motion.div>
            <span className="ml-1">Subtasks</span>
          </motion.button>
          <CanvasLogo className="w-4 h-4" />
        </div>
      </div>

      <div className="flex flex-col">
        <div className="flex">
          <Badge
            icon={<CalendarClock className="inline my-0.5 mr-2" size={18} />}
            value={formatDate(task.dueDate)}
          />
          <Badge value={`${task.pointsPossible} pts`} />
        </div>
      </div>

      <motion.div
        initial={false}
        animate={{
          height: isSubtaskSectionOpen ? "auto" : 0,
          opacity: isSubtaskSectionOpen ? 1 : 0,
        }}
        transition={{
          duration: 0.3,
          ease: "easeInOut",
        }}
        style={{ overflow: "hidden" }}
      >
        <SubtaskModal
          task={task}
          isOpen={isSubtaskSectionOpen}
          closeModal={toggleSubtaskSection}
          list={list}
        />
      </motion.div>
    </motion.div>
  );
}
