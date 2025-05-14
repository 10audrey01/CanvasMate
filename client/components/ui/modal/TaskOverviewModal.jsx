"use client";

import { useState, useEffect } from "react";
import { useTodoListsContext } from "@/contexts/TodoListContext";
import { Trash2, Pencil } from "lucide-react";
import Portal from "./helper/Portal";
import ModalDatePicker from "./helper/ModalDatePicker";
import ModalNameInput from "./helper/ModalNameInput";
import ModalPrioritySelector from "./helper/ModalPrioritySelector";
import ModalCancelButton from "./helper/ModalCancelButton";
import ModalSubmitButton from "./helper/ModalSubmitButton";
import ConfirmDeleteModal from "./ConfirmDeleteModal";
import dayjs from "dayjs";
import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "@/contexts/ThemeContext";

export default function TaskOverviewModal({
  isOpen,
  closeModal,
  list,
  task,
  subtask = null,
}) {
  const [taskName, setTaskName] = useState("");
  const [priority, setPriority] = useState("");
  const [dueDate, setDueDate] = useState(null);
  const [startDateTime, setStartDateTime] = useState(null);
  const [endDateTime, setEndDateTime] = useState(null);
  const [description, setDescription] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const { editTask, editSubtask } = useTodoListsContext();
  const [isDeleteModalOpen, setIsDeleteModelOpen] = useState(false);
  const [taskNameError, setTaskNameError] = useState("");
  const { theme } = useTheme();
  const subtasks = task?.subtasks || [];
  const total = subtasks.length;
  const completed = subtasks.filter((st) => st.completed).length;
  const progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Reset form fields when the modal opens, or when the task/subtask changes
  useEffect(() => {
    const item = subtask ?? task;
    if (!item) return;

    // Set default values
    setTaskName(item.name ?? item.taskName ?? "");
    setPriority(item.priority ?? "");
    setDueDate(item.dueDate ? dayjs(item.dueDate) : null);
    setStartDateTime(item.startTime ? dayjs(item.startTime) : null);
    setEndDateTime(item.endTime ? dayjs(item.endTime) : null);
    setDescription(item.description ?? "");
    setIsEditing(false);
  }, [isOpen, task, subtask]);

  // Click outside modal to close
  const handleOverlayClick = () => {
    closeModal();
  };

  // Prevent closing on modal click
  const handleModalClick = (event) => {
    event.stopPropagation();
  };

  // Cancel edits and reset values
  const handleCancelEditing = () => {
    const item = subtask ?? task;
    if (item) {
      setTaskName(item.name ?? item.taskName ?? "");
      setPriority(item.priority ?? "");
      setDueDate(item.dueDate ? dayjs(item.dueDate) : null);
      setStartDateTime(item.startTime ? dayjs(item.startTime) : null);
      setEndDateTime(item.endTime ? dayjs(item.endTime) : null);
      setDescription(item.description ?? "");
    }
    setIsEditing(false);
  };

  // Submit edits
  const handleSubmit = async () => {
    if (!taskName.trim()) {
      //Check for task name
      setTaskNameError("Task name is required.");
      return;
    }
    setTaskNameError("");

    // Build edited object
    const editedTask = {
      ...(subtask ? { name: taskName.trim() } : { taskName: taskName.trim() }),
      priority,
      completed: false,
      description,
      startTime: startDateTime ? new Date(startDateTime).toISOString() : null,
      endTime: endDateTime ? new Date(endDateTime).toISOString() : null,
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
    };

    try {
      if (subtask) {
        // If subtask is passed, we are editing a subtask
        // Use the task's originalListId if it exists (for aggregated view), otherwise use the list's ID
        const listId = task.originalListId || list._id;
        await editSubtask(listId, task._id, subtask._id, editedTask);
      } else {
        // Otherwise, we are editing a task
        // Use the task's originalListId if it exists (for aggregated view), otherwise use the list's ID
        const listId = task.originalListId || list._id;
        await editTask(listId, task._id, editedTask);
        closeModal();
      }
      setIsEditing(false);
    } catch (error) {
      console.error("Failed to edit task or subtask:", error);
    }
  };

  // Render modal
  return (
    <AnimatePresence>
      {/* Modal visible when isOpen is true*/}
      {isOpen && (
        <Portal>
          {/* Overlay with animation for fade-in/out*/}
          <motion.div
            data-testid="overlay"
            initial={{ opacity: 0 }} //Start hidden
            animate={{ opacity: 1 }} //Fade in
            exit={{ opacity: 0 }} //Fade out
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={handleOverlayClick} //click outside to close
          >
            <div
              className={
                theme == "light"
                  ? "bg-[#5f43b2] rounded-lg shadow-xl w-[500px] max-w-[95vw] max-h-[90vh] overflow-auto"
                  : "bg-[#3d2b79] rounded-lg shadow-xl w-[500px] max-w-[95vw] max-h-[90vh] overflow-auto"
              }
              onClick={handleModalClick} //stop close on modal click
            >
              {/* Header */}
              <div className="p-6 border-b border-white flex justify-between items-center">
                <h2 className="text-3xl font-bold text-white">
                  {/* Dynamic title based on editing and whether a subtask or not*/}
                  {subtask
                    ? `${isEditing ? "Edit Mode - " : ""} ${subtask.name}`
                    : `${isEditing ? "Edit" : ""} ${task.taskName}`}
                </h2>
                {/* Edit and Delete Buttons*/}
                <div className="flex gap-3 items-center">
                  {/* Edit button (toggles editing mode */}
                  <button
                    onClick={() => setIsEditing((prev) => !prev)}
                    className="text-blue-500 hover:text-blue-700 cursor-pointer"
                    title="Edit"
                  >
                    <Pencil size={20} />
                  </button>
                  {/* Delete button (opens delete confirmation modal */}
                  <button
                    onClick={() => setIsDeleteModelOpen(true)}
                    className="text-red-400 hover:text-red-600 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>

              {/* Body of modal with form fields for editing*/}
              <div className="p-6 space-y-6">
                {/* Task Name */}
                <div className="space-y-2">
                  {isEditing ? (
                    <ModalNameInput
                      placeholder="No name"
                      value={taskName}
                      onChange={(e) => setTaskName(e.target.value)}
                    />
                  ) : (
                    <div>
                      <h3 className="text-lg font-semibold underline mb-0 text-white">
                        Task Name
                      </h3>
                      <p className="text-white text-base">
                        {taskName || "No name"}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex gap-x-4">
                  {/* Priority */}
                  <div className="space-y-2 flex-1">
                    {isEditing ? (
                      // When editing, show dropdown to select task priority
                      <ModalPrioritySelector
                        value={priority}
                        onChange={(e) => setPriority(e.target.value)}
                      />
                    ) : (
                      // In view mode, display the current priority
                      <div>
                        <h3 className="text-lg font-semibold underline text-white">
                          Priority
                        </h3>
                        <p className="text-white capitalize text-base">
                          {priority || "None"}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Due Date */}
                  <div className="space-y-2 flex-1">
                    {isEditing ? (
                      <div>
                        <div className="text-sm font-semibold mb-0 text-white">
                          Due Date
                        </div>
                        <ModalDatePicker
                          name=""
                          placeholder="Select Due Date"
                          value={dueDate}
                          onChange={(value) => setDueDate(value)}
                          isWithPortal={true}
                        />
                      </div>
                    ) : (
                      // When not in editing mode, show the due date if available
                      <div>
                        <div className="text-lg font-semibold underline mb-0 text-white">
                          Due Date
                        </div>
                        <p className="text-white text-base">
                          {dueDate ? dueDate.format("MMM D, YYYY") : "None"}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-2">
                  {isEditing ? (
                    <div>
                      <div className="text-sm mb-0 text-white">Description</div>
                      {/* In editing mode, show textarea to edit task description */}
                      <textarea
                        className="w-full max-h-30 bg-white text-gray-900 px-3 pb-3 py-2 rounded focus:outline-none focus:ring focus:border-blue-400"
                        placeholder={"Enter task description"}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                      />
                    </div>
                  ) : (
                    // In view mode, show task description
                    <div>
                      <div className="text-lg font-semibold mb-0 underline text-white">
                        Description
                      </div>
                      <p className="text-white whitespace-pre-wrap text-base">
                        {description || "No description"}
                      </p>
                    </div>
                  )}
                </div>

                {/* Scheduling Time */}
                <div className="space-y-2">
                  {isEditing ? (
                    <div>
                      <h3 className="text-sm font-semibold text-white mb-0">
                        Scheduled Time To Work On
                      </h3>
                      <div className="flex flex-col sm:flex-row sm:space-x-4 space-y-2 sm:space-y-0">
                        <div className="flex-1">
                          {/* Start and End Time pickers for editing */}
                          <ModalDatePicker
                            name="Start"
                            placeholder="Select Start"
                            value={startDateTime}
                            onChange={(value) => setStartDateTime(value)}
                            isWithPortal={true}
                          />
                        </div>
                        <div className="flex-1">
                          <ModalDatePicker
                            name="End"
                            placeholder="Select End"
                            value={endDateTime}
                            onChange={(value) => setEndDateTime(value)}
                            isWithPortal={true}
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <h3 className="text-lg font-semibold underline mb-0 text-white">
                        Scheduled Time To Work On
                      </h3>
                      {/* In view mode, display the scheduled start and end time */}
                      <div className="text-white space-y-1">
                        <p>
                          <strong>Start:</strong>{" "}
                          {startDateTime
                            ? startDateTime.format("MMM D, YYYY h:mm A")
                            : "Not set"}
                        </p>
                        <p>
                          <strong>End:</strong>{" "}
                          {endDateTime
                            ? endDateTime.format("MMM D, YYYY h:mm A")
                            : "Not set"}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Subtask Progress Indicator */}
              {!subtask && total > 0 && (
                <div className="px-6 pb-6 space-y-2">
                  <h3 className="text-lg font-semibold text-white underline">
                    Subtask Progress
                  </h3>
                  {/* Shows the number of subtasks completed out of the total */}
                  <p className="text-sm text-white">
                    {completed} of {total} completed ({progressPercent}%)
                  </p>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    {/* Progress bar */}
                    <div
                      className={`h-2 rounded-full transition-all duration-300 
                    ${progressPercent <= 30 ? "bg-red-500" : ""} 
                    ${
                      progressPercent > 30 && progressPercent <= 70
                        ? "bg-yellow-500"
                        : ""
                    } 
                    ${progressPercent > 70 ? "bg-green-500" : ""}`}
                      style={{ width: `${progressPercent}%` }}
                    ></div>
                  </div>
                </div>
              )}

              {/* Footer */}
              {isEditing && (
                <div className="p-6 border-t border-white flex justify-end gap-2">
                  <ModalCancelButton
                    onClick={handleCancelEditing}
                    className="bg-red-600 hover:bg-red-700 text-white"
                  />
                  <ModalSubmitButton
                    name="Confirm"
                    onClick={handleSubmit} //Handles form submission
                    disabled={
                      !taskName?.trim() || //Task name must be non-empty
                      (startDateTime !== null && endDateTime === null) || //End time must exist when start time selected
                      (startDateTime === null && endDateTime !== null) //Start time must exist if end time is set
                    }
                  />
                </div>
              )}
            </div>
          </motion.div>

          <ConfirmDeleteModal
            isOpen={isDeleteModalOpen}
            closeModal={() => setIsDeleteModelOpen(false)}
            list={list}
            task={task}
            subtask={subtask}
          />
        </Portal>
      )}
    </AnimatePresence>
  );
}
