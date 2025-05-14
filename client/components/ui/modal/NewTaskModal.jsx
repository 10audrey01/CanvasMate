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

  // Function to form submission (adding a new task or subtask)
  const handleSubmit = async () => {
    if (!taskName.trim()) return;

    //Fields for each task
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
      resetAndCloseForm(); //reset form and close modal
    } catch (error) {
      console.error("Failed to add task:", error);
    }
  };

  //Function to reset form (and variables) and close modal after submission
  const resetAndCloseForm = () => {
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
          {/* Render modal in a separate portal*/}
          <motion.div
            data-testid="overlay"
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            initial={{ opacity: 0 }} //Initial opacity for animation
            animate={{ opacity: 1 }} //Final opacity for animation
            exit={{ opacity: 0 }} //Exit animation opacity
            transition={{ duration: 0.25, ease: "easeInOut" }} //Transition settings
            onClick={resetAndCloseForm} // Overlay click closes modal
          >
            <motion.div
              className={
                theme == "light"
                  ? "bg-[#5f43b2] rounded-lg shadow-xl w-[500px] max-w-[95vw] max-h-[90vh] overflow-auto"
                  : "bg-[#3d2b79] rounded-lg shadow-xl w-[500px] max-w-[95vw] max-h-[90vh] overflow-auto"
              }
              initial={{ scale: 0.95, opacity: 0 }} //Animation on modal opening
              animate={{ scale: 1, opacity: 1 }} //Final animation state
              exit={{ scale: 0.95, opacity: 0 }} //Animation when exiting
              transition={{ duration: 0.25, ease: "easeInOut" }}
              onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside modal
            >
              {/* Header */}
              <div className="p-6 border-b border-white">
                <h2 className="text-2xl font-bold text-white">
                  {task ? "Add New Subtask" : "Add New Task"}{" "}
                  {/* Dynamic title based on whether a task or subtask*/}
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
                    } //Placeholder changes based on context (task/subtask)
                    value={taskName}
                    onChange={(e) => setTaskName(e.target.value)} //Update task name state
                  />
                </div>

                <div className="flex gap-x-4">
                  {/* Priority */}
                  <div className="space-y-2 flex-1">
                    {/* Priority Selector */}
                    <ModalPrioritySelector
                      value={priority} //set priority value to the state
                      onChange={(e) => setPriority(e.target.value)} //Update priority state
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
                      value={dueDate} //Binding selected due date to state
                      onChange={(value) => setDueDate(value)} //Update due date state
                      isWithPortal={true} //Use portal for date picker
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
                    value={description} //Binding description field to the state
                    onChange={(e) => setDescription(e.target.value)} //Update description state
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
                        value={startDateTime} //Bind the start date to state
                        onChange={(date) => setStartDateTime(date)} //Update start date state
                        isWithPortal={true} //Use portal for date picker again
                      />
                    </div>
                    <div className="flex-1">
                      <ModalDatePicker
                        name="End"
                        placeholder="Select End"
                        value={endDateTime} //Bind the end date to state
                        onChange={(date) => setEndDateTime(date)} //Update end date state
                        isWithPortal={true} //Use portal for date picker
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="p-6 border-t border-white flex justify-end gap-2">
                {/* Cancel Button */}
                <ModalCancelButton
                  onClick={resetAndCloseForm}
                  className="bg-red-600 hover:bg-red-700 text-white"
                />
                {/* Submit Button */}
                <ModalSubmitButton
                  name={"Add Task"}
                  onClick={handleSubmit}
                  disabled={
                    !taskName.trim() || //Disable submit if task name is empty
                    (startDateTime !== null && endDateTime === null) || //Disable submit if start time is set but no end time set
                    (startDateTime === null && endDateTime !== null) //Disable submit if end time is set but start time is not
                  }
                />
              </div>
            </motion.div>
          </motion.div>
        </Portal>
      )}
    </AnimatePresence>
  );
}
