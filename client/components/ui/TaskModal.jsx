"use client"

import { useState } from "react"
import { useTodoListsContext } from "@/contexts/TodoListContext"

export default function TaskModal({ isOpen, closeModal, listName }) {
  const [taskName, setTaskName] = useState("")
  const [priority, setPriority] = useState("medium")
  const [dueDate, setDueDate] = useState(null)
  const { addTaskToTodoList } = useTodoListsContext()

  if (!isOpen) return null

  // Function to handle adding a task
  const handleAddTask = async () => {
    if (!taskName.trim()) return;
  
    const newTask = {
      taskName: taskName,
      priority: priority,
      dueDate: dueDate ? new Date(dueDate) : null,
      completed: false,
    };
  
    try {
      await addTaskToTodoList(listName, newTask); // listName must be available in this scope
  
      // Reset form and close modal
      setTaskName("");
      setPriority("medium");
      setDueDate(null);
      closeModal();
    } catch (error) {
      console.error("Failed to add task:", error);
    }
  };

  const getPriorityColor = (selectedPriority) => {
    const colors = {
      low: "bg-green-100 text-green-800 border-green-300",
      medium: "bg-yellow-100 text-yellow-800 border-yellow-300",
      high: "bg-red-100 text-red-800 border-red-300",
    }
    return colors[selectedPriority] || colors.medium
  }

  const getPriorityDot = (selectedPriority) => {
    const colors = {
      low: "bg-green-500",
      medium: "bg-yellow-500",
      high: "bg-red-500",
    }
    return colors[selectedPriority] || colors.medium
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
      <div className="bg-white rounded-lg shadow-xl w-[500px] max-w-[95vw] max-h-[90vh] overflow-auto">
        {/* Header */}
        <div className="p-6 border-b">
          <h2 className="text-2xl font-bold">Add New Task</h2>
          <p className="text-gray-500 mt-1">Create a new task with name, priority, and due date.</p>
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
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>

            <div
              className={`mt-2 px-3 py-1 rounded-md text-sm inline-flex items-center border ${getPriorityColor(priority)}`}
            >
              <span className={`mr-2 inline-block w-2 h-2 rounded-full ${getPriorityDot(priority)}`}></span>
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
          <button onClick={closeModal} className="px-4 py-2 border rounded-md hover:bg-gray-100 transition-colors">
            Cancel
          </button>
          <button
            onClick={handleAddTask}
            disabled={!taskName.trim()}
            className={`px-4 py-2 rounded-md text-white transition-colors ${
              taskName.trim() ? "bg-blue-600 hover:bg-blue-700" : "bg-blue-400 cursor-not-allowed"
            }`}
          >
            Add Task
          </button>
        </div>
      </div>
    </div>
  )
}
