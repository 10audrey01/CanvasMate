"use client";
import { CircleX } from "lucide-react";
import { useTodoListsContext } from "@/contexts/TodoListContext";
import Portal from "./helper/Portal";
import ModalCancelButton from "./helper/ModalCancelButton";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@/contexts/ThemeContext";

export default function ConfirmDeleteModal({
  isOpen,
  closeModal,
  list,
  task = null,
  subtask = null,
}) {
  const { deleteTodoList, deleteTask, deleteSubtask } = useTodoListsContext();
  const { theme } = useTheme()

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
      console.error(`Failed to remove ${subtask ? "subtask" : task ? "task" : "todo list"}:`, error);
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
            className= {theme == "light" ? "bg-[#5f43b2] rounded-lg shadow-xl w-[400px] max-w-[95vw] text-center relative p-6" : "bg-[#3d2b79] rounded-lg shadow-xl w-[400px] max-w-[95vw] text-center relative p-6"}
          >
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 flex items-center justify-center">
                <CircleX className="text-red-600 w-50 h-50" />
              </div>
            </div>

            <h2 className="text-2xl font-semibold mb-2 text-white">Are you sure?</h2>
            <p className="text-white mb-6">
              Do you really want to delete{" "}
              <strong>
                {subtask ? subtask.name : task ? task.taskName : list.listName}?{" "}
              </strong>
              This process cannot be undone.
            </p>

            <div className="flex justify-center gap-4">
              <ModalCancelButton onClick={closeModal} className = "bg-white text-red-600 hover:bg-gray-200 border-2"/>

              <button
                onClick={() => handleConfirm()}
                className="px-6 py-2 rounded-md bg-[#ff2e63] text-white hover:bg-[#e02457] hover:scale-103 transition cursor-pointer"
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
