"use client";

import { useState } from "react";
import { useTodoListsContext } from "@/contexts/TodoListContext";
import Portal from "./Portal";
import ModalDatePicker from "./modal/ModalDatePicker";
import ModalNameInput from "./modal/ModalNameInput";
import ModalPrioritySelector from "./modal/ModalPrioritySelector";
import ModalCancelButton from "./modal/ModalCancelButton";
import ModalSubmitButton from "./modal/ModalSubmitButton";
import { motion, AnimatePresence } from "framer-motion";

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
    taskToEdit && taskToEdit.dueDate ? new Date(taskToEdit.dueDate) : null
  );
  const { addTask, editTask } = useTodoListsContext();

  // Function to handle adding a task
  const handleSubmit = async () => {
    if (!taskName.trim()) return;

    const newTask = {
      taskName: taskName,
      priority: priority,
      dueDate: dueDate ? new Date(dueDate) : null,
    };

    try {
      if (!taskToEdit) {
        await addTask(list._id, newTask);
      } else {
        await editTask(list._id, taskToEdit._id, newTask);
      }

      resetAndCloseForm();
    } catch (error) {
      console.error("Failed to add or edit task:", error);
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
    <AnimatePresence>
      {isOpen && (
        <Portal>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="bg-white rounded-lg shadow-xl w-[500px] max-w-[95vw] max-h-[90vh] overflow-auto"
          >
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
                    taskToEdit ? "No current due date" : "Select Due Date"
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
                name={taskToEdit ? "Save Changes" : "Add Task"}
                onClick={handleSubmit}
                disabled={!taskName.trim()}
                taskToEdit={taskToEdit}
              />
            </div>
          </motion.div>
        </Portal>
      )}
    </AnimatePresence>
  );
}
