"use client";

import formatDate from "@/lib/formatDate";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { useTodoListsContext } from "@/contexts/TodoListContext";
import { CalendarClock, Plus, Trash2, ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";

export default function UserTask({ task, onToggle, listName }) {
  const [isCompleted, setIsCompleted] = useState(task.completed);
  const { addSubtaskToTask, deleteSubtask, editSubtask } = useTodoListsContext();
  const [newSubtaskName, setNewSubtaskName] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const [startDateTime, setStartDateTime] = useState(null);
  const [endDateTime, setEndDateTime] = useState(null);

  const handleSubtaskToggle = async (subtaskId, wasCompleted) => {
    try {
      await editSubtask(listName, task._id, subtaskId, { completed: !wasCompleted });
    } catch (error) {
      console.error("Error updating subtask:", error);
    }
  };

  const handleAddSubtask = async () => {
    if (!newSubtaskName.trim() || !startDateTime || !endDateTime) {
      alert("Please fill in all fields before adding a subtask.");
      return;
    }

    const newSubtask = {
      name: newSubtaskName.trim(),
      completed: false,
      startTime: startDateTime.toISOString(),
      endTime: endDateTime.toISOString(),
    };

    try {
      // Add the subtask to the backend
      await addSubtaskToTask(listName, task._id, newSubtask);
      // Update the local state (if not automatically updated by context)
      task.subtasks.push(newSubtask);

      // Reset modal state
      setShowModal(false);
      setNewSubtaskName("");
      setStartDateTime(null);
      setEndDateTime(null);
    } catch (error) {
      console.error("Failed to add subtask:", error);
      alert("Failed to add subtask. Please try again.");
    }
  };

  const handleDeleteSubtask = async (subtaskId) => {
    try {
      await deleteSubtask(listName, task._id, subtaskId);
    } catch (error) {
      console.error("Failed to remove subtask:", error);
    }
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
          <button onClick={() => setIsExpanded((prev) => !prev)} className="text-sm text-blue-400 hover:text-blue-600 flex items-center">
            {isExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
            <span className="ml-1">Subtasks</span>
          </button>
        </div>

        <div className="flex flex-col">
          <div className="flex">
            <div className="flex items-center text-xs text-white bg-blue-600/80 rounded-full px-2 py-0.5 mt-1 mr-1 w-fit">
              <CalendarClock className="inline my-0.5 mr-2" size={18} />
              {formatDate(task.dueDate)}
            </div>
            <div className="flex items-center text-xs text-white bg-blue-600/80 rounded-full px-2 py-0.5 mt-1 w-fit">
              {task.priority === "high" ? "!!!" : task.priority === "medium" ? "!!" : "!"}
            </div>
          </div>
        </div>

        {isExpanded && (
          <div className="mt-2 ml-6 text-sm border-l border-white/20 pl-4">
            {task.subtasks.map((sub) => (
              <div key={sub._id} className="flex items-center justify-between mb-1">
                <div className="flex flex-col">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      className="mr-2"
                      checked={sub.completed}
                      onChange={() => handleSubtaskToggle(sub._id, sub.completed)}
                    />
                    <span className={sub.completed ? "line-through text-gray-400" : ""}>
                      {sub.name}
                    </span>
                  </div>
                  {/* Display start and end times */}
                  {(sub.startTime || sub.endTime) && (
                    <div className="text-xs text-gray-500 mt-1">
                      {sub.startTime && (
                        <div>
                          <span className="font-medium">Start:</span> {new Date(sub.startTime).toLocaleString()}
                        </div>
                      )}
                      {sub.endTime && (
                        <div>
                          <span className="font-medium">End:</span> {new Date(sub.endTime).toLocaleString()}
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => handleDeleteSubtask(sub._id)}
                  className="text-red-400 hover:text-red-600"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}

            <div className="flex items-center mt-2">
              <button
                onClick={() => setShowModal(true)}
                className="text-green-500 hover:text-green-700 flex items-center"
              >
                <Plus size={20} className="mr-1" />
                Add Subtask
              </button>
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white text-black rounded-xl p-6 w-[22rem] shadow-2xl border border-gray-300">
            <h2 className="text-lg font-semibold mb-4">Add Subtask</h2>

            <input
              type="text"
              placeholder="Subtask name"
              className="w-full border px-3 py-2 mb-3 rounded focus:outline-none focus:ring focus:border-blue-400"
              value={newSubtaskName}
              onChange={(e) => setNewSubtaskName(e.target.value)}
            />

            <div className="text-sm font-semibold mb-1">Start</div>
            <DatePicker
              selected={startDateTime}
              onChange={(date) => setStartDateTime(date)}
              showTimeSelect
              dateFormat="Pp"
              className="w-full border px-3 py-2 mb-3 rounded focus:outline-none focus:ring focus:border-blue-400"
              placeholderText="Select start date and time"
            />

            <div className="text-sm font-semibold mb-1">End</div>
            <DatePicker
              selected={endDateTime}
              onChange={(date) => setEndDateTime(date)}
              showTimeSelect
              dateFormat="Pp"
              className="w-full border px-3 py-2 mb-4 rounded focus:outline-none focus:ring focus:border-blue-400"
              placeholderText="Select end date and time"
            />

            <div className="flex justify-end gap-2">
              <button
                className="bg-gray-200 text-black px-4 py-1 rounded hover:bg-gray-300"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
              <button
                className="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700"
                onClick={handleAddSubtask}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
