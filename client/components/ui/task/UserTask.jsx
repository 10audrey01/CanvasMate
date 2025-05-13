import { CalendarClock, ChevronDown, ChevronRight, Info } from "lucide-react";
import { useState } from "react";
import SubtaskDropdownSection from "@/components/ui/task/SubtaskSection";
import formatDate from "@/lib/formatDate";
import PriorityBadge from "./PriorityBadge";
import Badge from "@/components/ui/task/Badge";
import { motion } from "framer-motion";
import TaskCheckbox from "./TaskCheckbox";
import TaskOverviewModal from "../modal/TaskOverviewModal";
import { useDragContext } from "@/contexts/DragContext";

export default function UserTask({ task, onToggle, list }) {
  const { isDragging } = useDragContext();
  const [isCompleted, setIsCompleted] = useState(task.completed);
  const [isSubtaskDropdownOpen, setSubtaskDropdownOpen] = useState(false);
  const [isOverviewModalOpen, setisOverviewModalOpen] = useState(false);

  const toggleSubtaskDropdown = () => {
    setSubtaskDropdownOpen((prev) => !prev);
  };

  // Toggle the completed state of the task
  const handleTaskToggle = () => {
    const newCompletedValue = !isCompleted;
    setIsCompleted(newCompletedValue);
    onToggle(task, newCompletedValue);
  };

  return (
    <div data-testid="user-task">
      <motion.div
        layout={!isDragging.current}
        whileHover={{ backgroundColor: "rgba(255, 255, 255, 0.2)" }}
        className="flex flex-col px-2 pb-2 mb-4 rounded-sm"
      >
        {/* Task Header Section */}
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <TaskCheckbox
              task={task}
              isCompleted={isCompleted}
              onToggle={handleTaskToggle}
            />
          </div>
          <div className="flex items-center gap-3">
            <motion.button
              layout={!isDragging.current}
              initial={false}
              onClick={toggleSubtaskDropdown}
              className="text-sm text-blue-400 flex items-center cursor-pointer hover:text-blue-600"
              transition={{ duration: 0.3 }}
            >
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
            <button
              onClick={() => setisOverviewModalOpen(true)}
              data-testid="info-button"
            >
              <Info className="text-white-400 w-4 h-4 cursor-pointer hover:text-blue-600 " />
            </button>
            <TaskOverviewModal
              isOpen={isOverviewModalOpen}
              closeModal={() => setisOverviewModalOpen(false)}
              list={list}
              task={task}
            />
          </div>
        </div>
        <div className="flex flex-col">
          <div className="flex items-center">
            <div className="flex gap-2 flex-wrap mt-1">
              <PriorityBadge priority={task.priority} />
              {/* Task Optional Fields Section */}
              {task.dueDate && (
                <Badge
                  icon={
                    <CalendarClock className="inline my-0.5 mr-2" size={16} />
                  }
                  value={formatDate(task.dueDate)}
                />
              )}
              {task.startTime && (
                <div className="flex items-center text-xs bg-gray-300/30 rounded-full px-2 py-0.5 text-gray-700">
                  Start: {formatDate(task.startTime)}
                </div>
              )}
              {task.endTime && (
                <div className="flex items-center text-xs bg-gray-300/30 rounded-full px-2 py-0.5 text-gray-700">
                  End: {formatDate(task.endTime)}
                </div>
              )}
            </div>
          </div>
        </div>
        {/* Subtask Section */}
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
    </div>
  );
}
