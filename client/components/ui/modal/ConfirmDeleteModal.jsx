"use client";
import { CircleX } from "lucide-react";
import { useTodoListsContext } from "@/contexts/TodoListContext";
import Portal from "./helper/Portal";
import ModalCancelButton from "./helper/ModalCancelButton";
import { motion, AnimatePresence } from "framer-motion";

export default function ConfirmDeleteModal({
  isOpen,
  closeModal,
  list,
  task = null,
  subtask = null,
}) {
  const { deleteTodoList, deleteTask, deleteSubtask } = useTodoListsContext();

  const handleConfirm = async () => {
    try {
      if (subtask) {
        await deleteSubtask(list._id, task._id, subtask._id);
      } else if (task) {
        await deleteTask(list._id, task._id);
      } else {
        await deleteTodoList(list._id);
      }
      closeModal();
    } catch (error) {
      console.error("Failed to remove subtask:", error);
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
            className="bg-white rounded-lg shadow-xl w-[400px] max-w-[95vw] text-center relative p-6"
          >
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 flex items-center justify-center">
                <CircleX className="text-[#ff2e63] w-50 h-50" />
              </div>
            </div>

            <h2 className="text-2xl font-semibold mb-2">Are you sure?</h2>
            <p className="text-gray-500 mb-6">
              Do you really want to delete{" "}
              <strong>
                {subtask ? subtask.name : task ? task.taskName : list.listName}?{" "}
              </strong>
              This process cannot be undone.
            </p>

            <div className="flex justify-center gap-4">
              <ModalCancelButton onClick={closeModal} />

              <button
                onClick={() => handleConfirm()}
                className="px-6 py-2 rounded-md bg-[#ff2e63] text-white hover:bg-[#e02457] transition cursor-pointer"
              >
                Delete
              </button>
            </div>
          </motion.div>
        </Portal>
      )}
    </AnimatePresence>
  );
}
