"use client";

import { useState } from "react";
import { useTodoListsContext } from "@/contexts/TodoListContext";
import Portal from "./Portal";
import ModalDatePicker from "./modal/ModalDatePicker";
import ModalNameInput from "./modal/ModalNameInput";
import ModalPrioritySelector from "./modal/ModalPrioritySelector";
import ModalCancelButton from "./modal/ModalCancelButton";
import ModalSubmitButton from "./modal/ModalSubmitButton";
import DatePicker from "react-datepicker";

export default function TaskModal({
  isOpen,
  closeModal,
  list
}) {
  const [taskName, setTaskName] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState(null);
  const { addTask } = useTodoListsContext();

  if (!isOpen) return null;

  // Function to handle adding a task
  const handleSubmit = async () => {
    if (!taskName.trim()) return;

    const newTask = {
      taskName: taskName,
      priority: priority,
      dueDate: dueDate ? new Date(dueDate) : null,
    };

    try {
      await addTask(list._id, newTask);
      resetAndCloseForm();
    } catch (error) {
      console.error("Failed to add task:", error);
    }
  };

  const resetAndCloseForm = () => {
    // Reset form and close modal
    setTaskName("");
    setPriority("Medium");
    setDueDate(null);
    closeModal();
  };

  return (
    <Portal isOpen={isOpen}>
      <div className="bg-white rounded-lg shadow-xl w-[500px] max-w-[95vw] max-h-[90vh] overflow-auto">
        {/* Header */}
        <div className="p-6 border-b">
          <h2 className="text-2xl font-bold">
            Add New Task
          </h2>
          <p className="text-gray-500 mt-1">
            Create a new task with name and priority.
          </p>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Task Name */}
          <div className="space-y-2">
            <ModalNameInput
              placeholder="Enter task name"
              value={taskName}
              onChange={(e) => setTaskName(e.target.value)}
            />
          </div>

          {/* Priority */}
          <div className="space-y-2">
            <ModalPrioritySelector
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            />
          </div>

          {/* Due Date */}
          <div className="space-y-2">
            <ModalDatePicker
              name="Due Date"
              placeholder={
               "Select Due Date"
              }
              value={dueDate}
              onChange={(date) => setDueDate(date)}
              isWithPortal={true}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t flex justify-end gap-2">
          <ModalCancelButton onClick={resetAndCloseForm} />

          <ModalSubmitButton
            name={"Add Task"}
            onClick={handleSubmit}
            disabled={!taskName.trim()}
          />
        </div>
      </div>
    </Portal>
  );
}
