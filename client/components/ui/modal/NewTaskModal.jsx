"use client";

import { useState } from "react";
import { useTodoListsContext } from "@/contexts/TodoListContext";
import Portal from "./helper/Portal";
import ModalDatePicker from "./helper/ModalDatePicker";
import ModalNameInput from "./helper/ModalNameInput";
import ModalPrioritySelector from "./helper/ModalPrioritySelector";
import ModalCancelButton from "./helper/ModalCancelButton";
import ModalSubmitButton from "./helper/ModalSubmitButton";
import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "@/contexts/ThemeContext";

export default function NewTaskModal({ isOpen, closeModal, list, task }) {
  // If task is passed, it means we are adding a new subtask instead of a new task
  const [taskName, setTaskName] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState(null);
  const [startDateTime, setStartDateTime] = useState(null);
  const [endDateTime, setEndDateTime] = useState(null);
  const [description, setDescription] = useState("");
  const { addTask, addSubtaskToTask } = useTodoListsContext();
  const { theme, toggleTheme } = useTheme();

  // Function to handle adding a task
  const handleSubmit = async () => {
    if (!taskName.trim()) return;

    const newTask = {
      ...(task ? { name: taskName.trim() } : { taskName: taskName.trim() }),
      priority: priority,
      completed: false,
      description: description,
      startTime: startDateTime ? new Date(startDateTime).toISOString() : null,
      endTime: endDateTime ? new Date(endDateTime).toISOString() : null,
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
    };

    try {
      if (task) {
        // If task is passed, we are adding a subtask
        // Use the task's originalListId if it exists (for aggregated view), otherwise use the list's ID
        const listId = task.originalListId || list._id;
        await addSubtaskToTask(listId, task._id, newTask);
      } else {
        // Otherwise, we are adding a new task
        await addTask(list._id, newTask);
      }
      resetAndCloseForm();
    } catch (error) {
      console.error("Failed to add task:", error);
    }
  };

  const isSubmitDisabled =
    !taskName.trim() ||
    (startDateTime && !endDateTime) ||
    (!startDateTime && endDateTime) ||
    (startDateTime && endDateTime && new Date(startDateTime) >= new Date(endDateTime)); // Prevent submitting when startDate is after endDate.

  const resetAndCloseForm = () => {
    // Reset form and close modal
    setTaskName("");
    setPriority("Medium");
    setDueDate(null);
    setStartDateTime(null);
    setEndDateTime(null);
    setDescription("");
    closeModal();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <Portal>
          <motion.div
            data-testid="overlay"
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            onClick={resetAndCloseForm} // Overlay click closes modal
          >
            <motion.div
              className={
                theme == "light"
                  ? "bg-[#5f43b2] rounded-lg shadow-xl w-[500px] max-w-[95vw] max-h-[90vh] overflow-auto"
                  : "bg-[#3d2b79] rounded-lg shadow-xl w-[500px] max-w-[95vw] max-h-[90vh] overflow-auto"
              }
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside modal
            >
              {/* Header */}
              <div className="p-6 border-b border-white">
                <h2 className="text-2xl font-bold text-white">
                  {task ? "Add New Subtask" : "Add New Task"}
                </h2>
                <p className="text-white mt-1">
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
                    placeholder={
                      task ? "Enter subtask name" : "Enter task name"
                    }
                    value={taskName}
                    onChange={(e) => setTaskName(e.target.value)}
                  />
                </div>

                <div className="flex gap-x-4">
                  {/* Priority */}
                  <div className="space-y-2 flex-1">
                    <ModalPrioritySelector
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                    />
                  </div>

                  {/* Due Date */}
                  <div className="space-y-2">
                    <div className="text-sm font-semibold mb-1 flex-1 text-white">
                      Due Date
                      <span className="ml-1 text-white italic font-normal">
                        (Optional)
                      </span>
                    </div>
                    <ModalDatePicker
                      name=""
                      placeholder="Select Due Date"
                      value={dueDate}
                      onChange={(value) => setDueDate(value)}
                      isWithPortal={true}
                    />
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <div className="text-sm font-semibold mb-1 flex-1 text-white">
                    Description
                    <span className="ml-1 text-white italic font-normal">
                      (Optional)
                    </span>
                  </div>
                  <textarea
                    className="w-full max-h-30 border px-3 pb-3 py-2 rounded focus:outline-none focus:ring focus:border-blue-400 bg-white text-gray-900"
                    placeholder="Enter task description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                {/* Scheduled Time */}
                <div className="space-y-2">
                  <div className="text-sm font-semibold mb-1 text-white">
                    Scheduled Time To Work On
                    <span className="ml-1 text-white italic font-normal">
                      (Optional) Fill in both or none
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:space-x-4 space-y-2 sm:space-y-0">
                    <div className="flex-1">
                      <ModalDatePicker
                        name="Start"
                        placeholder="Select Start"
                        value={startDateTime}
                        onChange={(date) => setStartDateTime(date)}
                        isWithPortal={true}
                      />
                    </div>
                    <div className="flex-1">
                      <ModalDatePicker
                        name="End"
                        placeholder="Select End"
                        value={endDateTime}
                        onChange={(date) => setEndDateTime(date)}
                        isWithPortal={true}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="p-6 border-t border-white flex justify-end gap-2">
                <ModalCancelButton onClick={resetAndCloseForm} className="bg-red-600 hover:bg-red-700 text-white" />
                <ModalSubmitButton
                  name={"Add Task"}
                  onClick={handleSubmit}
                  disabled={isSubmitDisabled}
                />
              </div>
            </motion.div>
          </motion.div>
        </Portal>
      )}
    </AnimatePresence>
  );
}
