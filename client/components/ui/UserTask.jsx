import {
  CalendarClock,
  Plus,
  Trash2,
  ChevronDown,
  ChevronRight,
  Pencil,
} from "lucide-react";
import { useState } from "react";
import SubtaskModal from "@/components/ui/SubtaskModal";
import ConfirmDeleteModal from "./ConfirmDeleteModal";

export default function UserTask({ task, onToggle, list }) {
  const [isCompleted, setIsCompleted] = useState(task.completed);
  const [isSubtaskModalOpen, setIsSubtaskModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModelOpen] = useState(false);
  const openDeleteModal = () => setIsDeleteModelOpen(true);
  const closeDeleteModal = () => setIsDeleteModelOpen(false);  

  const toggleSubtaskModal = () => {
    setIsSubtaskModalOpen((prev) => !prev);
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
          <button
            onClick={toggleSubtaskModal}
            className="text-sm text-blue-400 hover:text-blue-600 flex items-center"
          >
            {isSubtaskModalOpen ? (
              <ChevronDown size={18} />
            ) : (
              <ChevronRight size={18} />
            )}
            <span>Subtasks</span>
          </button>
          <button
            onClick={openDeleteModal}
            className="text-red-400 hover:text-red-600 cursor-pointer"
          >
            <Trash2 size={16} />
          </button>
        </div>

        {isSubtaskModalOpen && (
          <SubtaskModal
            task={task}
            isOpen={isSubtaskModalOpen}
            closeModal={toggleSubtaskModal}
            list={list}
          />
        )}
      </div>
      <ConfirmDeleteModal isOpen={isDeleteModalOpen} closeModal={closeDeleteModal} list={list} task={task}/>
    </div>
  );
}
