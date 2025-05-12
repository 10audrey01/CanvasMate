"use client";

import { useDragContext } from "@/contexts/DragContext";
import formatDate from "@/lib/formatDate";
import { CalendarClock, ChevronRight } from "lucide-react";
import CanvasLogo from "@/components/ui/CanvasLogo";
import SubtaskDropdownSection from "@/components/ui/task/SubtaskSection";
import { useState } from "react";
import Badge from "@/components/ui/task/Badge";
import { motion } from "framer-motion";
import TaskCheckbox from "./TaskCheckbox";

export default function CanvasTask({ task, list }) {
  const { isDragging } = useDragContext();
  const [isSubtaskDropdownOpen, setSubtaskDropdownOpen] = useState(false);

  const toggleSubtaskDropdown = () => {
    setSubtaskDropdownOpen((prev) => !prev);
  };

  return (
    <motion.div
      layout={!isDragging.current} // layout is disabled when dragging a list to prevent floating
      whileHover={{ backgroundColor: "rgba(255, 255, 255, 0.2)" }}
      className="flex flex-col  px-2 pb-2 mb-4 rounded-sm"
    >
      {/* Checkbox and task name display */}
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <TaskCheckbox
            task={task}
            isCompleted={task.completed}
            disabled={true}
          />
        </div>
        <div className="flex items-center gap-2 mx-2">
          {/* Button to toggle subtasks dropdown */}
          <motion.button
            layout={!isDragging.current}
            initial={false}
            onClick={toggleSubtaskDropdown}
            className="text-sm text-blue-400 flex items-center cursor-pointer hover:text-blue-600"
            transition={{ duration: 0.3 }}
          >
            {/* Rotating Chevron icon */}
            <motion.div
              initial={false}
              animate={{ rotate: isSubtaskDropdownOpen ? 90 : 0 }}
              transition={{
                duration: 0.3,
              }}
            >
              <ChevronRight size={18} />
            </motion.div>
            <span className="ml-1">Subtasks</span>
          </motion.button>
          {/* Canvas logo for differentiation */}
          <CanvasLogo data-testid="canvas-logo" className="w-4 h-4" />
        </div>
      </div>

      <div className="flex flex-col">
        <div className="flex">
          {/* Task metadata badges (due date, points) */}
          <Badge
            icon={<CalendarClock className="inline my-0.5 mr-2" size={18} />}
            value={formatDate(task.dueDate)}
          />
          <Badge value={`${task.pointsPossible} pts`} />
        </div>
      </div>

      {/* Animated subtasks dropdown section */}
      <motion.div
        initial={false}
        animate={{
          height: isSubtaskDropdownOpen ? "auto" : 0,
          opacity: isSubtaskDropdownOpen ? 1 : 0,
        }}
        transition={{
          duration: 0.3,
          ease: "easeInOut",
        }}
        style={{ overflow: "hidden" }}
      >
        <SubtaskDropdownSection
          task={task}
          isOpen={isSubtaskDropdownOpen}
          closeModal={toggleSubtaskDropdown}
          list={list}
        />
      </motion.div>
    </motion.div>
  );
}
