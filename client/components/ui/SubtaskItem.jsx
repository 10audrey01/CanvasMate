import { CalendarClock, Trash2, Info } from "lucide-react";
import { useState } from "react";
import DateBadge from "./Badge";
import PriorityBadge from "./PriorityBadge";
import formatDate from "@/lib/formatDate";
import SubtaskOverviewModal from "./TaskOverviewModal";
import { motion } from "framer-motion";
import { useDragContext } from "@/contexts/DragContext";
import TaskCheckbox from "./TaskCheckbox";
import { sub } from "date-fns";

export default function SubtaskItem({ subtask, onToggle, list, task }) {
  const { isDragging } = useDragContext();
  const [isCompleted, setIsCompleted] = useState(subtask.completed);
  const [isOverviewModalOpen, setisOverviewModalOpen] = useState(false);

  const handleTaskToggle = () => {
    const newCompletedValue = !isCompleted;
    setIsCompleted(newCompletedValue);
    onToggle(subtask, newCompletedValue);
  };

  return (
    <motion.div
      layout={!isDragging.current}
      className="flex flex-col w-full mb-1"
    >
      {/* <div className="flex flex-col w-full mb-1"> */}
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center">
          <TaskCheckbox
            task={subtask}
            isCompleted={isCompleted}
            onToggle={handleTaskToggle}
          />
        </div>
        <button onClick={() => setisOverviewModalOpen(true)}>
          <Info className="text-white-400 w-4 h-4 cursor-pointer hover:text-blue-600" />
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
      <SubtaskOverviewModal
        isOpen={isOverviewModalOpen}
        closeModal={() => setisOverviewModalOpen(false)}
        list={list}
        task={task}
        subtask={subtask}
      />
    </motion.div>
  );
}
