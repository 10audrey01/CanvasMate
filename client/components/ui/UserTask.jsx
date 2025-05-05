import { ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";
import SubtaskModal from "@/components/ui/SubtaskModal";

export default function UserTask({ task, onToggle, listName }) {
  const [isCompleted, setIsCompleted] = useState(task.completed);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSubtaskModalOpen, setIsSubtaskModalOpen] = useState(false); // Add this state to control modal visibility

  const toggleSubtaskModal = () => {
    setIsSubtaskModalOpen((prev) => !prev); // Toggle the modal visibility
  };

  return (
    <div>
      <div className="flex flex-col hover:bg-white/20 px-2 pb-2 mb-4 rounded-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <input
              id={task._id}
              type="checkbox"
              className="mr-6"
              checked={task.completed}
              onChange={() => { onToggle(task, !task.completed) }}
            />
            <span className={task.completed ? "line-through text-gray-500" : ""}>{task.taskName}</span>
          </div>
          <button onClick={toggleSubtaskModal} className="text-sm text-blue-400 hover:text-blue-600 flex items-center">
            {isSubtaskModalOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
            <span className="ml-1">Subtasks</span>
          </button>
        </div>

        {isSubtaskModalOpen && <SubtaskModal task={task} isOpen={isSubtaskModalOpen} closeModal={toggleSubtaskModal} listName={listName} />}
      </div>
    </div>
  );
}
