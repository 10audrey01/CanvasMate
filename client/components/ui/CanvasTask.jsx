"use client";

import formatDate from "@/lib/formatDate";
import { CalendarClock, ChevronDown, ChevronRight } from "lucide-react";
import CanvasLogo from "@/components/ui/CanvasLogo";
import SubtaskDropdownSection from "@/components/ui/SubtaskSection";
import { useState } from "react";
import Badge from "@/components/ui/Badge";

export default function CanvasTask({ task, list }) {
  const [isSubtaskDropdownOpen, setSubtaskDropdownOpen] = useState(false);

  const toggleSubtaskModal = () => {
    setSubtaskDropdownOpen((prev) => !prev);
  };

  return (
    <div className="flex flex-col hover:bg-white/20 px-2 pb-2 mb-4 rounded-sm">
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
                ? "line-through text-gray-500 text-left"
                : "text-left"
            }
          >
            {task.taskName}
          </span>
        </div>
        <div className="flex items-center gap-2 mx-2">
          <button
            onClick={toggleSubtaskModal}
            className="text-sm text-blue-400 hover:text-blue-600 flex items-center"
          >
            {isSubtaskDropdownOpen ? (
              <ChevronDown size={18} />
            ) : (
              <ChevronRight size={18} />
            )}
            <span>Subtasks</span>
          </button>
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

      {isSubtaskDropdownOpen && (
        <SubtaskDropdownSection
          task={task}
          list={list}
          isOpen={isSubtaskDropdownOpen}
          closeModal={toggleSubtaskModal}
        />
      )}
    </div>
  );
}
