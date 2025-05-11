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
  const subtasks = task?.subtasks || [];
  const total = subtasks.length;
  const completed = subtasks.filter((st) => st.completed).length;
  const progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;

  useEffect(() => {
    // Reset form fields when the modal opens, or when the task/subtask changes
    const item = subtask ?? task;
    if (!item) return;

    setTaskName(item.name ?? item.taskName ?? "");
    setPriority(item.priority ?? "");
    setDueDate(item.dueDate ? dayjs(item.dueDate) : null);
    setStartDateTime(item.startTime ? dayjs(item.startTime) : null);
    setEndDateTime(item.endTime ? dayjs(item.endTime) : null);
    setDescription(item.description ?? "");
    setIsEditing(false);
  }, [isOpen, task, subtask]);

  const handleOverlayClick = () => {
    closeModal();
  };

  const handleModalClick = (event) => {
    event.stopPropagation();
  };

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

  const handleSubmit = async () => {
    if (!taskName.trim()) {
      setTaskNameError("Task name is required.");
      return;
    }
    setTaskNameError("");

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

  return (
    <AnimatePresence>
      {isOpen && (
        <Portal>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={handleOverlayClick}
          >
            <div
              className="bg-white rounded-lg shadow-xl w-[500px] max-w-[95vw] max-h-[90vh] overflow-auto"
              onClick={handleModalClick}
            >
              {/* Header */}
              <div className="p-6 border-b flex justify-between items-center">
                <h2 className="text-2xl font-bold">
                  {subtask
                    ? `${isEditing ? "Edit Mode - " : ""} ${subtask.name}`
                    : `${isEditing ? "Edit" : ""} ${task.taskName}`}
                </h2>
                <div className="flex gap-3 items-center">
                  <button
                    onClick={() => setIsEditing((prev) => !prev)}
                    className="text-blue-500 hover:text-blue-700 cursor-pointer"
                    title="Edit"
                  >
                    <Pencil size={20} />
                  </button>
                  <button
                    onClick={() => setIsDeleteModelOpen(true)}
                    className="text-red-400 hover:text-red-600 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>

              {/* Body */}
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
                      <h3 className="text-sm font-semibold">Task Name</h3>
                      <p className="text-gray-700">{taskName || "No name"}</p>
                    </div>
                  )}
                </div>

                <div className="flex gap-x-4">
                  {/* Priority */}
                  <div className="space-y-2 flex-1">
                    {isEditing ? (
                      <ModalPrioritySelector
                        value={priority}
                        onChange={(e) => setPriority(e.target.value)}
                      />
                    ) : (
                      <div>
                        <h3 className="text-sm font-semibold">Priority</h3>
                        <p className="text-gray-700 capitalize">
                          {priority || "None"}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Due Date */}
                  <div className="space-y-2 flex-1">
                    <div className="text-sm font-semibold mb-1">Due Date</div>
                    {isEditing ? (
                      <ModalDatePicker
                        name=""
                        placeholder="Select Due Date"
                        value={dueDate}
                        onChange={(value) => setDueDate(value)}
                        isWithPortal={true}
                      />
                    ) : (
                      <p className="text-gray-700">
                        {dueDate ? dueDate.format("MMM D, YYYY") : "None"}
                      </p>
                    )}
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <div className="text-sm font-semibold mb-1">Description</div>
                  {isEditing ? (
                    <textarea
                      className="w-full max-h-30 border px-3 pb-3 py-2 rounded focus:outline-none focus:ring focus:border-blue-400"
                      placeholder={"Enter task description"}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  ) : (
                    <p className="text-gray-700 whitespace-pre-wrap">
                      {description || "No description"}
                    </p>
                  )}
                </div>

                {/* Scheduling Time */}
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold mb-1">
                    Scheduled Time To Work On
                  </h3>
                  {isEditing ? (
                    <div className="flex flex-col sm:flex-row sm:space-x-4 space-y-2 sm:space-y-0">
                      <div className="flex-1">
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
                  ) : (
                    <div className="text-gray-700 space-y-1">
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
                  )}
                </div>
              </div>

              {/* Subtask Progress Indicator */}
              {!subtask && total > 0 && (
                <div className="px-6 pb-6 space-y-2">
                  <h3 className="text-sm font-semibold text-gray-700">
                    Subtask Progress
                  </h3>
                  <p className="text-sm text-gray-600">
                    {completed} of {total} completed ({progressPercent}%)
                  </p>
                  <div className="w-full bg-gray-200 rounded-full h-2">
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
                <div className="p-6 border-t flex justify-end gap-2">
                  <ModalCancelButton onClick={handleCancelEditing} />
                  <ModalSubmitButton
                    name="Confirm"
                    onClick={handleSubmit}
                    disabled={
                      !taskName?.trim() ||
                      (startDateTime !== null && endDateTime === null) ||
                      (startDateTime === null && endDateTime !== null)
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
