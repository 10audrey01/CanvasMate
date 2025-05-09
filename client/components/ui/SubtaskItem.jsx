import { CalendarClock, Trash2 } from "lucide-react";
import DateBadge from "./Badge";
import PriorityBadge from "./PriorityBadge";
import formatDate from "@/lib/formatDate";

export default function SubtaskItem({ subtask, onToggle, onDelete }) {
  return (
    <div className="flex items-center justify-between mb-1">
      <div className="flex flex-col">
        <div className="flex items-center">
          <input
            type="checkbox"
            className="mr-2 cursor-pointer"
            checked={subtask.completed}
            onChange={() => onToggle(subtask._id, subtask.completed)}
          />
          <span
            className={subtask.completed ? "line-through text-gray-400" : ""}
          >
            {subtask.name}
          </span>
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
    </div>
  );
}
