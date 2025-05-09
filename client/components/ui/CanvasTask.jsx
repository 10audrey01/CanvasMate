"use client";

import { useDragContext } from "@/contexts/DragContext";
import formatDate from "@/lib/formatDate";
import { CalendarClock, ChevronRight } from "lucide-react";
import CanvasLogo from "@/components/ui/CanvasLogo";
import SubtaskDropdownSection from "@/components/ui/SubtaskSection";
import { useState } from "react";
import Badge from "@/components/ui/Badge";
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
      layout={!isDragging.current}
      whileHover={{ backgroundColor: "rgba(255, 255, 255, 0.2)" }}
      className="flex flex-col  px-2 pb-2 mb-4 rounded-sm"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <TaskCheckbox
            task={task}
            isCompleted={task.completed}
            disabled={true}
          />
        </div>
        <div className="flex items-center gap-2 mx-2">
          <button
            onClick={toggleSubtaskDropdown}
            className="text-sm text-blue-400 hover:text-blue-600 flex items-center"
          >
            {isSubtaskModalOpen ? (
              <ChevronDown size={18} />
            ) : (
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
          height: isSubtaskDropdownOpen ? "auto" : 0,
          opacity: isSubtaskDropdownOpen ? 1 : 0,
        }}
        transition={{
          duration: 0.3,
          ease: "easeInOut",
        }}
        style={{ overflow: "hidden" }}
      >
        <SubtaskModal
          task={task}
          isOpen={isSubtaskDropdownOpen}
          closeModal={toggleSubtaskDropdown}
          list={list}
          isOpen={isSubtaskModalOpen}
          closeModal={toggleSubtaskDropdown}
        />
      </motion.div>
    </motion.div>
  );
}
