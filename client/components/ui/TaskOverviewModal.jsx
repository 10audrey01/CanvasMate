"use client";

import { useState, useEffect } from "react";
import { useTodoListsContext } from "@/contexts/TodoListContext";
import { Trash2 } from "lucide-react";
import Portal from "./Portal";
import ModalDatePicker from "./modal/ModalDatePicker";
import ModalNameInput from "./modal/ModalNameInput";
import ModalPrioritySelector from "./modal/ModalPrioritySelector";
import ModalCancelButton from "./modal/ModalCancelButton";
import ModalSubmitButton from "./modal/ModalSubmitButton";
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
  const { editTask, editSubtask } = useTodoListsContext();
  const [isDeleteModalOpen, setIsDeleteModelOpen] = useState(false);

  useEffect(() => {
    // Reset form fields when the modal opens, or when the task/subtask changes
    const item = subtask ?? task;
    if (!item) return;
    console.log();

    console.log("Start time", item.startDateTime);
    console.log("End time", item.startDateTime);
    console.log("Start time", dayjs(item.startDateTime));
    console.log("Start time", dayjs(item.endDateTime));
    setTaskName(item.name ?? item.taskName ?? "");
    setPriority(item.priority);
    setDueDate(item.dueDate ? dayjs(item.dueDate) : null);
    setStartDateTime(item.startTime ? dayjs(item.startTime) : null);
    setEndDateTime(item.endTime ? dayjs(item.endTime) : null);
    setDescription(item.description ?? "");
  }, [isOpen, task, subtask]);

  // Function to handle editing a task or subtask
  const handleSubmit = async () => {
    if (!taskName.trim()) return;

    const editedTask = {
      ...(subtask ? { name: taskName.trim() } : { taskName: taskName.trim() }),
      priority: priority,
      completed: false,
      description: description,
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
    } catch (error) {
      console.error("Failed to edit task or subtask:", error);
    }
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
            <div className="bg-white rounded-lg shadow-xl w-[500px] max-w-[95vw] max-h-[90vh] overflow-auto">
              {/* Header */}
              <div className="p-6 border-b flex justify-between items-center">
                <h2 className="text-2xl font-bold">
                  {subtask ? `Edit ${subtask.name}` : `Edit ${task.taskName}`}
                </h2>
                <button
                  onClick={() => setIsDeleteModelOpen(true)}
                  className="text-red-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 space-y-6">
                {/* Task Name */}
                <div className="space-y-2">
                  <ModalNameInput
                    placeholder="No name"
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
                    <div className="text-sm font-semibold mb-1 flex-1">
                      Due Date
                      <span className="ml-1 text-gray-400 italic font-normal">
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
                  <div className="text-sm font-semibold mb-1 flex-1">
                    Description
                    <span className="ml-1 text-gray-400 italic font-normal">
                      (Optional)
                    </span>
                  </div>
                  <textarea
                    className="w-full max-h-30 border px-3 pb-3 py-2 rounded focus:outline-none focus:ring focus:border-blue-400 "
                    placeholder={"Enter task description"}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                {/* Scheduling Time */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold mb-1">
                      Scheduled Time To Work On
                    </h3>
                  </div>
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
                </div>
              </div>

              {/* Footer */}
              <div className="p-6 border-t flex justify-end gap-2">
                <ModalCancelButton onClick={() => closeModal()} />

                <ModalSubmitButton
                  name={"Confirm"}
                  onClick={handleSubmit}
                  disabled={
                    !taskName?.trim() ||
                    (startDateTime !== null && endDateTime === null) ||
                    (startDateTime === null && endDateTime !== null)
                  }
                />
              </div>
            </div>
            <ConfirmDeleteModal
              isOpen={isDeleteModalOpen}
              closeModal={() => setIsDeleteModelOpen(false)}
              list={list}
              task={task}
              subtask={subtask}
            />
          </motion.div>
        </Portal>
      )}
    </AnimatePresence>
  );
}
