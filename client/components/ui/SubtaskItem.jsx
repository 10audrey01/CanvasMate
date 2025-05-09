import { CalendarClock, Trash2, Pencil } from "lucide-react";
import { useState } from "react";
import DateBadge from "./Badge";
import PriorityBadge from "./PriorityBadge";
import formatDate from "@/lib/formatDate";
import SubtaskOverviewModal from "./TaskOverviewModal";

export default function SubtaskItem({
  subtask,
  onToggle,
  onDelete,
  list,
  task,
}) {
  const [isOverviewModalOpen, setisOverviewModalOpen] = useState(false);

  return (
    <div className="flex items-center justify-between mb-1">
      <div className="flex flex-col">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center">
            <input
              type="checkbox"
              className="mr-2"
              checked={subtask.completed}
              onChange={() => onToggle(subtask._id, subtask.completed)}
            />
            <span
              className={subtask.completed ? "line-through text-gray-400" : ""}
            >
              {subtask.name}
            </span>
          </div>
          <button onClick={() => setisOverviewModalOpen(true)}>
            <Pencil className="text-white-400 w-4 h-4 cursor-pointer hover:text-blue-600 " />
          </button>
        </div>
        <div className="flex gap-2 flex-wrap mt-1">
          <PriorityBadge priority={subtask.priority} />
          {subtask.dueDate && (
            <DateBadge
              value={formatDate(subtask.dueDate)}
              icon={<CalendarClock className="inline my-0.5 mr-2" size={16} />}
            />
          )}
          {subtask.startTime && (
            <div className="flex items-center text-xs bg-gray-300/30 rounded-full px-2 py-0.5 text-gray-700">
              Start: {formatDate(subtask.startTime)}
            </div>
          )}
          {subtask.endTime && (
            <div className="flex items-center text-xs bg-gray-300/30 rounded-full px-2 py-0.5 text-gray-700">
              End: {formatDate(subtask.endTime)}
            </div>
          )}
        </div>
      </div>
      <button
        onClick={() => onDelete(subtask._id)}
        className="text-red-400 hover:text-red-600"
      >
        <Trash2 size={16} />
      </button>
      <SubtaskOverviewModal
        isOpen={isOverviewModalOpen}
        closeModal={() => setisOverviewModalOpen(false)}
        list={list}
        task={task}
        subtask={subtask}
      />
    </div>
  );
}
