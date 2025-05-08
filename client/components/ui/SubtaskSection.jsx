import { useTodoListsContext } from "@/contexts/TodoListContext";
import { Plus } from "lucide-react";
import "react-datepicker/dist/react-datepicker.css";
import { useState } from "react";
import SubtaskItem from "./SubtaskItem";
import SubtaskForm from "./SubtaskModal";

export default function SubtaskModal({ task, list }) {
  const { addSubtaskToTask, deleteSubtask, editSubtask } =
    useTodoListsContext();
  const [newSubtaskName, setNewSubtaskName] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [showModal, setShowModal] = useState(false);
  const [startDateTime, setStartDateTime] = useState(null);
  const [endDateTime, setEndDateTime] = useState(null);
  const [dueDate, setDueDate] = useState(null);
  const [showAdvancedTimes, setShowAdvancedTimes] = useState(false);

  const handleSubtaskToggle = async (subtaskId, wasCompleted) => {
    try {
      await editSubtask(list._id, task._id, subtaskId, {
        completed: !wasCompleted,
      });
    } catch (error) {
      console.error("Error updating subtask:", error);
    }
  };

  const handleDeleteSubtask = async (subtaskId) => {
    console.log(subtaskId);
    console.log("Deleting subtask with:", {
      listName: list.listName,
      taskId: task._id,
      subtaskId,
    });
    try {
      await deleteSubtask(list._id, task._id, subtaskId);
      task.subtasks = task.subtasks.filter((sub) => sub._id !== subtaskId);
    } catch (error) {
      console.error("Failed to remove subtask:", error);
    }
  };

  return (
    <div>
      <div className="flex flex-col mt-2 ml-6 text-sm border-l border-white/20 pl-4">
        {task.subtasks.map((subtask, index) => (
          <SubtaskItem
            key={index}
            subtask={subtask}
            onToggle={handleSubtaskToggle}
            onDelete={handleDeleteSubtask}
          />
        ))}
        <div className="flex items-center mt-2">
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center px-4 py-2 bg-white/80 text-green-500 hover:bg-white hover:text-green-700 border border-green-300 rounded-md shadow-sm transition-all"
          >
            <Plus size={20} className="mr-1" />
            Add Subtask
          </button>
        </div>

        {showModal && (
          <SubtaskForm
            list={list}
            task={task}
            onClose={() => setShowModal(false)}
          />
        )}
      </div>
    </div>
  );
}
