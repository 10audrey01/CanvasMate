"use client";

import { useState } from "react";
import { useTodoListsContext } from "@/contexts/TodoListContext";
import Portal from "./Portal";

export default function TaskModal({
  isOpen,
  closeModal,
  list,
  taskToEdit = null,
}) {
  const [taskName, setTaskName] = useState(
    taskToEdit ? taskToEdit.taskName : ""
  );
  const [priority, setPriority] = useState(
    taskToEdit ? taskToEdit.priority : "Medium"
  );
  const [dueDate, setDueDate] = useState(
    taskToEdit && taskToEdit.dueDate
      ? new Date(taskToEdit.dueDate).toISOString().split("T")[0]
      : null
  );
  const { addTaskToTodoList, editTask } = useTodoListsContext();

  if (!isOpen) return null;

  // Function to handle adding a task
  const handleSubmit = async () => {
    if (!taskName.trim()) return;

    const newTask = {
      taskName: taskName,
      priority: priority,
      dueDate: dueDate ? new Date(dueDate) : null,
      completed: false,
    };

    try {
      if (!taskToEdit) {
        await addTaskToTodoList(list._id, newTask);
      } else {
        await editTask(list._id, taskToEdit._id, newTask);
      }

      // Reset form and close modal
      setTaskName("");
      setPriority("Medium");
      setDueDate(null);
      closeModal();
    } catch (error) {
      console.error("Failed to add or edit task:", error);
    }
  };

  const getPriorityColor = (selectedPriority) => {
    const colors = {
      Low: "bg-green-100 text-green-800 border-green-300",
      Medium: "bg-yellow-100 text-yellow-800 border-yellow-300",
      High: "bg-red-100 text-red-800 border-red-300",
    };
    return colors[selectedPriority] || colors.Medium;
  };

  const getPriorityDot = (selectedPriority) => {
    const colors = {
      Low: "bg-green-500",
      Medium: "bg-yellow-500",
      High: "bg-red-500",
    };
    return colors[selectedPriority] || colors.Medium;
  };

  return (
    <Portal isOpen={isOpen}>
      <div className="bg-white rounded-lg shadow-xl w-[500px] max-w-[95vw] max-h-[90vh] overflow-auto">
        {/* Header */}
        <div className="p-6 border-b">
          <h2 className="text-2xl font-bold">
            {taskToEdit ? "Edit Task" : "Add New Task"}
          </h2>
          <p className="text-gray-500 mt-1">
            {taskToEdit
              ? "Update task details."
              : "Create a new task with name, priority, and due date."}
          </p>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Task Name */}
          <div className="space-y-2">
            <label htmlFor="taskName" className="block font-medium">
              Task Name
            </label>
            <input
              id="taskName"
              type="text"
              value={taskName}
              onChange={(e) => setTaskName(e.target.value)}
              placeholder="Enter task name"
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Priority */}
          <div className="space-y-2">
            <label htmlFor="priority" className="block font-medium">
              Priority Level
            </label>
            <select
              id="priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>

            <div
              className={`mt-2 px-3 py-1 rounded-md text-sm inline-flex items-center border ${getPriorityColor(
                priority
              )}`}
            >
              <span
                className={`mr-2 inline-block w-2 h-2 rounded-full ${getPriorityDot(
                  priority
                )}`}
              ></span>
              <span className="capitalize">{priority} Priority</span>
            </div>
          </div>

          {/* Due Date */}
          <div className="space-y-2">
            <label htmlFor="dueDate" className="block font-medium">
              Due Date
            </label>
            <input
              id="dueDate"
              type="date"
              value={dueDate || ""}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t flex justify-end gap-2">
          <button
            onClick={closeModal}
            className="px-4 py-2 border rounded-md hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!taskName.trim()}
            className={`px-4 py-2 rounded-md text-white transition-colors ${
              taskName.trim()
                ? "bg-blue-600 hover:bg-blue-700"
                : "bg-blue-400 cursor-not-allowed"
            }`}
          >
           {taskToEdit ? "Save Changes" : "Add Task"}
          </button>
        </div>
      </div>
    </Portal>
  );
}
