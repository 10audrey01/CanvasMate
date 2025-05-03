"use client";

import formatDate from "@/lib/formatDate";
import { CalendarClock } from "lucide-react";
import { useState } from "react";

export default function UserTask({ task, onToggle }) {
  const [isCompleted, setIsCompleted] = useState(task.completed);

  const handleToggle = () => {
    setIsCompleted((prev) => !prev);
    onToggle(task, !isCompleted);
  };
  
  return (
    <div className="flex flex-col hover:bg-white/20 px-2 pb-2 mb-4 rounded-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <input
            id={task._id}
            type="checkbox"
            className="mr-6"
            checked={isCompleted}
            onChange={handleToggle}
          />
          <span className={isCompleted ? "line-through text-gray-500" : ""} >{task.taskName}</span>
        </div>
      </div>
      <div className="flex flex-col">
        <div className="flex">
          <div className="flex items-center text-xs text-white bg-blue-600/80 rounded-full px-2 py-0.5 mt-1 mr-1 w-fit">
            <CalendarClock className="inline my-0.5 mr-2" size={18} />
            {formatDate(task.dueDate)}
          </div>
          <div className="flex items-center text-xs text-white bg-blue-600/80 rounded-full px-2 py-0.5 mt-1 w-fit">
            {task.priority === "high"
              ? "!!!"
              : task.priority === "medium"
              ? "!!"
              : "!"}
          </div>
        </div>
      </div>
    </div>
  );
}
