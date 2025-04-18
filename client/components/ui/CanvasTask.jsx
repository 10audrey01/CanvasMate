"use client";

import formatDate from "@/lib/formatDate";
import { CalendarClock } from "lucide-react";
import CanvasLogo from "./CanvasLogo";

export default function CanvasTask({ task }) {
  return (
    <div className="flex flex-col hover:bg-white/20 px-2 pb-2 mb-4 rounded-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <input
            type="checkbox"
            className="mr-6"
            checked={task.has_submitted_submissions}
            disabled
            onChange={() => {}}
          />
          <span>{task.name}</span>
        </div>
        <CanvasLogo className="w-4 h-4" />
      </div>
      <div className="flex flex-col">
        <div className="flex">
          <div className="flex items-center text-xs text-white bg-blue-600/80 rounded-full px-2 py-0.5 mt-1 mr-1 w-fit">
            <CalendarClock className="inline my-0.5 mr-2" size={18} />
            {formatDate(task.due_at)}
          </div>
          <div className="flex items-center text-xs text-white bg-blue-600/80 rounded-full px-2 py-0.5 mt-1 w-fit">
            {task.points_possible} pts
          </div>
        </div>
      </div>
    </div>
  );
}
