"use client";

import formatDate from "@/lib/formatDate";
import { CalendarClock, Plus, Trash2, ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";

export default function UserTask({ task, onToggle }) {
  const [isCompleted, setIsCompleted] = useState(task.completed);
  const [subtasks, setSubtasks] = useState(task.subtasks || []);
  const [newSubtask, setNewSubtask] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);

  const handleToggle = () => {
    setIsCompleted((prev) => !prev);
    onToggle(task, !isCompleted);
  };

  const handleSubtaskToggle = (index) => {
    const updated = [...subtasks];
    updated[index].completed = !updated[index].completed;
    setSubtasks(updated);
  };

  const handleAddSubtask = () => {
    if (newSubtask.trim() === "") return;
    setSubtasks([
      ...subtasks,
      { name: newSubtask.trim(), completed: false }
    ]);
    setNewSubtask("");
  };

  const handleDeleteSubtask = (index) => {
    const updated = subtasks.filter((_, i) => i !== index);
    setSubtasks(updated);
  };
  return (
    <div className="flex flex-col hover:bg-white/20 px-2 pb-2 mb-4 rounded-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <input
            id={task._id}
            type="checkbox"
            className="mr-6"
            checked={task.completed}
            onChange={() => {onToggle(task, !task.completed)}}
          />
          <span className={task.completed ? "line-through text-gray-500" : ""} >{task.taskName}</span>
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
            {task.priority === "high"
              ? "!!!"
              : task.priority === "medium"
              ? "!!"
              : "!"}
          </div>
        </div>
      </div>
      {isExpanded && (
        <div className="mt-2 ml-6 text-sm border-l border-white/20 pl-4">
          {subtasks.map((sub, index) => (
            <div key={index} className="flex items-center justify-between mb-1">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  className="mr-2"
                  checked={sub.completed}
                  onChange={() => handleSubtaskToggle(index)}
                />
                <span className={sub.completed ? "line-through text-gray-400" : ""}>
                  {sub.name}
                </span>
              </div>
              <button onClick={() => handleDeleteSubtask(index)} className="text-red-400 hover:text-red-600">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
          <div className="flex items-center mt-2">
            <input
              type="text"
              className="bg-white/10 border border-white/20 rounded px-2 py-1 mr-2 text-sm w-full"
              value={newSubtask}
              onChange={(e) => setNewSubtask(e.target.value)}
              placeholder="Add a subtask..."
            />
            <button onClick={handleAddSubtask} className="text-green-500 hover:text-green-700">
              <Plus size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
