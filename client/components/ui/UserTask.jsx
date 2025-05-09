import { useDragContext } from "@/contexts/DragContext";
import {
  CalendarClock,
  Trash2,
  ChevronRight,
  Pencil,
  Check,
} from "lucide-react";
import { useState } from "react";
import SubtaskModal from "@/components/ui/SubtaskSection";
import ConfirmDeleteModal from "./ConfirmDeleteModal";
import TaskModal from "./TaskModal";
import formatDate from "@/lib/formatDate";
import PriorityBadge from "./PriorityBadge";
import Badge from "@/components/ui/Badge";
import { motion } from "framer-motion";

export default function UserTask({ task, onToggle, list }) {
  const { isDragging } = useDragContext();

  const [isCompleted, setIsCompleted] = useState(task.completed);
  const [isSubtaskSectionOpen, setIsSubtaskSectionOpen] = useState(false);

  const [isEditModalOpen, setisEditModalOpen] = useState(false);
  const openEditModal = () => setisEditModalOpen(true);
  const closeEditModal = () => setisEditModalOpen(false);

  const [isDeleteModalOpen, setIsDeleteModelOpen] = useState(false);
  const openDeleteModal = () => setIsDeleteModelOpen(true);
  const closeDeleteModal = () => setIsDeleteModelOpen(false);

  const toggleSubtaskSection = () => {
    setIsSubtaskSectionOpen((prev) => !prev);
  };

  const handleSubtaskToggle = () => {
    const newCompletedValue = !isCompleted;
    setIsCompleted(newCompletedValue);
    onToggle(task, newCompletedValue);
  };

  return (
    <div>
      <motion.div
        layout={!isDragging.current}
        whileHover={{ backgroundColor: "rgba(255, 255, 255, 0.2)" }}
        className="flex flex-col px-2 pb-2 mb-4 rounded-sm"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <input
              id={task._id}
              type="checkbox"
              className="mr-4 cursor-pointer"
              checked={isCompleted}
              onChange={handleSubtaskToggle}
            />
            <span
              className={
                isCompleted
                  ? "line-through text-gray-500 text-left mr-2"
                  : "text-left mr-2"
              }
            >
              {task.taskName}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <motion.button
              layout={!isDragging.current}
              initial={false}
              onClick={toggleSubtaskSection}
              className="text-sm text-blue-400 flex items-center cursor-pointer"
              whileHover={{ color: "#3b82f6" }} // Tailwind blue-500
              transition={{ duration: 0.3 }}
            >
              <motion.div
                initial={false}
                animate={{ rotate: isSubtaskSectionOpen ? 90 : 0 }}
                transition={{
                  duration: 0.3,
                }}
              >
                <ChevronRight size={18} />
              </motion.div>
              <span className="ml-1">Subtasks</span>
            </motion.button>
            <button onClick={openEditModal}>
              <Pencil className="text-white-400 w-4 h-4 cursor-pointer hover:text-blue-600 " />
            </button>
            <button
              onClick={openDeleteModal}
              className="text-red-400 hover:text-red-600 cursor-pointer"
            >
              <Trash2 size={16} />
            </button>
            <TaskModal
              isOpen={isEditModalOpen}
              closeModal={closeEditModal}
              list={list}
              taskToEdit={task}
            />
          </div>
        </div>
        <div className="flex flex-col">
          <div className="flex items-center">
            <div className="flex gap-2 flex-wrap mt-1">
              <PriorityBadge priority={task.priority} />

              {task.dueDate && (
                <Badge
                  icon={
                    <CalendarClock className="inline my-0.5 mr-2" size={16} />
                  }
                  value={formatDate(task.dueDate)}
                />
              )}
            </div>
          </div>
        </div>

        <motion.div
          initial={false}
          animate={{
            height: isSubtaskSectionOpen ? "auto" : 0,
            opacity: isSubtaskSectionOpen ? 1 : 0,
          }}
          transition={{
            duration: 0.3,
            ease: "easeInOut",
          }}
          style={{ overflow: "hidden" }}
        >
          <SubtaskModal
            task={task}
            isOpen={isSubtaskSectionOpen}
            closeModal={toggleSubtaskSection}
            list={list}
          />
        </motion.div>
      </motion.div>
      <ConfirmDeleteModal
        isOpen={isDeleteModalOpen}
        closeModal={closeDeleteModal}
        list={list}
        task={task}
      />
    </div>
  );
}
