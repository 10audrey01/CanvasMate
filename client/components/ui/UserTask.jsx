import {
  CalendarClock,
  Trash2,
  ChevronDown,
  ChevronRight,
  Pencil,
} from "lucide-react";
import { useState } from "react";
import SubtaskDropdownSection from "@/components/ui/SubtaskSection";
import ConfirmDeleteModal from "./ConfirmDeleteModal";
import TaskModal from "./NewTaskModal";
import formatDate from "@/lib/formatDate";
import PriorityBadge from "./PriorityBadge";
import Badge from "@/components/ui/Badge";

export default function UserTask({ task, onToggle, list }) {
  const [isCompleted, setIsCompleted] = useState(task.completed);
  const [isSubtaskDropdownOpen, setSubtaskDropdownOpen] = useState(false);

  const [isEditModalOpen, setisEditModalOpen] = useState(false);
  const openEditModal = () => setisEditModalOpen(true);
  const closeEditModal = () => setisEditModalOpen(false);

  const [isDeleteModalOpen, setIsDeleteModelOpen] = useState(false);
  const openDeleteModal = () => setIsDeleteModelOpen(true);
  const closeDeleteModal = () => setIsDeleteModelOpen(false);

  const toggleSubtaskModal = () => {
    setSubtaskDropdownOpen((prev) => !prev);
  };

  const handleToggle = () => {
    const newCompletedValue = !isCompleted;
    setIsCompleted(newCompletedValue);
    onToggle(task, newCompletedValue);
  };

  return (
    <div>
      <div className="flex flex-col hover:bg-white/20 px-2 pb-2 mb-4 rounded-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <input
              id={task._id}
              type="checkbox"
              className="mr-4"
              checked={isCompleted}
              onChange={handleToggle}
            />
            <span
              className={
                isCompleted
                  ? "line-through text-gray-500 text-left"
                  : "text-left"
              }
            >
              {task.taskName}
            </span>
          </div>
          <div className="flex items-center gap-3">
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

        {isSubtaskDropdownOpen && (
          <SubtaskDropdownSection
            task={task}
            isOpen={isSubtaskDropdownOpen}
            closeModal={toggleSubtaskModal}
            list={list}
          />
        )}
      </div>
      <ConfirmDeleteModal
        isOpen={isDeleteModalOpen}
        closeModal={closeDeleteModal}
        list={list}
        task={task}
      />
    </div>
  );
}
