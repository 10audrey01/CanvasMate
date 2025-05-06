"use client";

import formatDate from "@/lib/formatDate";
import { CalendarClock, ChevronDown, ChevronRight } from "lucide-react";
import CanvasLogo from "@/components/ui/CanvasLogo";
import SubtaskModal from "@/components/ui/SubtaskModal";
import { useState } from "react";

export default function CanvasTask({ task, listName }) {
  const [isSubtaskModalOpen, setIsSubtaskModalOpen] = useState(false);

  const toggleSubtaskModal = () => {
    setIsSubtaskModalOpen((prev) => !prev);
  };

  return (
    <div className="flex flex-col hover:bg-white/20 px-2 pb-2 mb-4 rounded-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <input
            id={task._id}
            type="checkbox"
            className="mr-6"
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
        <div className="flex items-center gap-2">
          <button
            onClick={toggleSubtaskModal}
            className="text-sm text-blue-400 hover:text-blue-600 flex items-center"
          >
            {isSubtaskModalOpen ? (
              <ChevronDown size={18} />
            ) : (
              <ChevronRight size={18} />
            )}
            <span className="ml-1">Subtasks</span>
          </button>
          <CanvasLogo className="w-4 h-4" />
        </div>
      </div>

      <div className="flex flex-col">
        <div className="flex">
          <div className="flex items-center text-xs text-white bg-blue-600/80 rounded-full px-2 py-0.5 mt-1 mr-1 w-fit">
            <CalendarClock className="inline my-0.5 mr-2" size={18} />
            {formatDate(task.dueDate)}
          </div>
          <div className="flex items-center text-xs text-white bg-blue-600/80 rounded-full px-2 py-0.5 mt-1 w-fit">
            {task.pointsPossible} pts
          </div>
        </div>
      </div>

      {isSubtaskModalOpen && (
        <SubtaskModal
          task={task}
          listName={listName}
          isOpen={isSubtaskModalOpen}
          closeModal={toggleSubtaskModal}
        />
      )}
    </div>
  );
}
