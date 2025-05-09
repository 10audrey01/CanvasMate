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

export default function TaskModal({ isOpen, closeModal, list, task = null }) {
  // If task is passed, it means we are adding a new subtask instead of a new task
  const [taskName, setTaskName] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState(null);
  const [startDateTime, setStartDateTime] = useState(null);
  const [endDateTime, setEndDateTime] = useState(null);
  const { addTask, addSubtaskToTask } = useTodoListsContext();

  console.log("Task ", task);

  if (!isOpen) return null;

  // Function to handle adding a task
  const handleSubmit = async () => {
    if (!taskName.trim()) return;

    const newSubtask = {
      ...(task ? { name: taskName.trim() } : { taskName: taskName.trim() }),
      priority: priority,
      completed: false,
      startTime: startDateTime ? startDateTime.toISOString() : null,
      endTime: endDateTime ? endDateTime.toISOString() : null,
      dueDate: dueDate ? dueDate.toISOString() : null,
    };

    try {
      if (task) {
        // If task is passed, we are adding a subtask
        console.log("Adding subtask to task:", task);
        console.log("New subtask:", newSubtask);
        await addSubtaskToTask(list._id, task._id, newSubtask);
      } else {
        // Otherwise, we are adding a new task
        console.log("Adding new task:", newSubtask);
        await addTask(list._id, newSubtask);
      }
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
    setStartDateTime(null);
    setEndDateTime(null);
    closeModal();
  };

  return (
    <Portal isOpen={isOpen}>
      <div className="bg-white rounded-lg shadow-xl w-[500px] max-w-[95vw] max-h-[90vh] overflow-auto">
        {/* Header */}
        <div className="p-6 border-b">
          <h2 className="text-2xl font-bold">{task ? "Add New Subtask"  : "Add New Task" }</h2>
          <p className="text-gray-500 mt-1">
            {task
              ? "Create a new subtask with name and priority."
              : "Create a new task with name and priority."}
          </p>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Task Name */}
          <div className="space-y-2">
            <ModalNameInput
              placeholder={task ? "Enter subtask name" : "Enter task name"}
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
            <div className="text-sm text-gray-500 italic">Optionally add:</div>
            <ModalDatePicker
              name="Due Date"
              placeholder="Select Due Date"
              value={dueDate}
              onChange={(date) => setDueDate(date)}
              isWithPortal={true}
            />
          </div>
          {/* Scheduling Time */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold mb-1">
              Scheduled Time To Work On
            </h3>
            <h3 className="text-xs text-gray-500  italic">
              Fill in both Start and End
            </h3>
            <div className="flex flex-col sm:flex-row sm:space-x-4 space-y-2 sm:space-y-0">
              <div className="flex-1">
                <ModalDatePicker
                  name="Start"
                  placeholder="Select Start"
                  value={startDateTime}
                  onChange={(date) => setStartDateTime(date)} // Replace with setStartTime if separating state
                  isWithPortal={true}
                />
              </div>
              <div className="flex-1">
                <ModalDatePicker
                  name="End"
                  placeholder="Select End"
                  value={endDateTime}
                  onChange={(date) => setEndDateTime(date)} // Replace with setEndTime if separating state
                  isWithPortal={true}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t flex justify-end gap-2">
          <ModalCancelButton onClick={resetAndCloseForm} />

          <ModalSubmitButton
            name={"Add Task"}
            onClick={handleSubmit}
            disabled={!taskName.trim() ||
              (startDateTime !== null && endDateTime === null) ||
              (startDateTime === null && endDateTime !== null)}
          />
        </div>
      </div>
    </Portal>
  );
}
