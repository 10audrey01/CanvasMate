import { useTodoListsContext } from "@/contexts/TodoListContext";
import { Plus } from "lucide-react";
import "react-datepicker/dist/react-datepicker.css";
import { useState } from "react";
import SubtaskItem from "./SubtaskItem";
import NewSubtaskModal from "@/components/ui/modal/NewTaskModal";

export default function SubtaskDropdownSection({ task, list }) {
  const { editSubtask } = useTodoListsContext();
  const [showModal, setShowModal] = useState(false);

  const handleSubtaskToggle = async (subtaskId, wasCompleted) => {
    try {
      // Use the task's originalListId if it exists (for aggregated view), otherwise use the list's ID
      const listId = task.originalListId || list._id;
      await editSubtask(listId, task._id, subtaskId, {
        completed: !wasCompleted,
      });
    } catch (error) {
      console.error("Error updating subtask:", error);
    }
  };

  return (
    <div>
      <div className="flex flex-col mt-2 ml-6 text-sm border-l border-white/20 pl-4">
        {task.subtasks.map((subtask) => (
          <SubtaskItem
            key={subtask._id}
            subtask={subtask}
            onToggle={handleSubtaskToggle}
            task={task}
            list={list}
          />
        ))}
        <div className="flex items-center mt-2 mb-1">
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center cursor-pointer px-4 py-2 bg-white/80 text-green-500 hover:bg-white hover:text-green-700 border border-green-300 rounded-md shadow-sm transition-all"
          >
            <Plus size={20} strokeWidth={3} className="mr-1" />
            Add Subtask
          </button>
        </div>

        {showModal && (
          <NewSubtaskModal
            isOpen={showModal}
            list={list}
            task={task}
            closeModal={() => setShowModal(false)}
          />
        )}
      </div>
    </div>
  );
}
