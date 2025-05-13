"use client";

import { useState } from "react";
import { ChevronUp, Plus, X, Check, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import ConfirmDeleteModal from "../modal/ConfirmDeleteModal";

export default function ListManager({
  lists,
  handleToggleViewing,
  handleAddTodoList,
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isAddingList, setIsAddingList] = useState(false);
  const [newListName, setNewListName] = useState("");
  const [deleteModalState, setDeleteModalState] = useState({
    isOpen: false,
    listToDelete: null,
  });

  const toggleCollapse = () => setIsCollapsed(!isCollapsed);

  const confirmAddList = () => {
    if (!newListName.trim()) return;
    handleAddTodoList(newListName);
    setNewListName("");
    setIsAddingList(false);
  };

  const cancelAddList = () => {
    setNewListName("");
    setIsAddingList(false);
  };

  const openDeleteModal = (list) => {
    setDeleteModalState({ isOpen: true, listToDelete: list });
  };

  const closeDeleteModal = () => {
    setDeleteModalState({ isOpen: false, listToDelete: null });
  };

  return (
    <div className="p-4 pt-2 max-h-155 flex flex-col h-full">
      {/* Header */}

      <motion.button
        initial={false}
        onClick={toggleCollapse}
        data-testid="collapse-btn"
        className="text-white cursor-pointer flex items-center justify-between w-full mb-2"
        whileHover={{ color: "#3b82f6" }}
        transition={{ duration: 0.3 }}
      >
        <span>Lists</span>
        <motion.div
          initial={false}
          animate={{ rotate: isCollapsed ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <ChevronUp size={18} />
        </motion.div>
      </motion.button>

      {/* Lists */}
      <motion.div
        initial={false}
        animate={{
          height: isCollapsed ? 0 : "auto",
          opacity: isCollapsed ? 0 : 1,
        }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="overflow-y-auto hide-scrollbar flex-1 space-y-2"
        data-testid="list-wrapper"
      >
        {lists.map((list) => (
          <div
            key={list._id}
            className="flex items-center justify-between mb-1"
          >
            <div className="flex items-center gap-2 flex-1 overflow-hidden">
              <input
                type="checkbox"
                id={list._id}
                checked={list.isViewing}
                onChange={() => handleToggleViewing(list)}
                className="w-3 h-3 rounded border-gray-300 text-white focus:ring-gray-500 cursor-pointer"
              />
              <label
                htmlFor={list._id}
                className="text-sm cursor-pointer text-white truncate"
              >
                {list.listName}
              </label>
            </div>
            {list.type === "custom" && (
              <button
                onClick={() => openDeleteModal(list)}
                className="text-red-400 hover:text-red-600 cursor-pointer"
              >
                <Trash2 size={16} data-testid="trash-icon" />
              </button>
            )}
          </div>
        ))}

        {/* Add New List */}
        <div>
          {isAddingList ? (
            <div className="flex items-center gap-2 mt-2">
              <input
                type="text"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder="List name"
                className="w-full p-1 border-white rounded text-sm text-white bg-gray-800 focus:outline-none focus:border"
              />
              <button
                onClick={confirmAddList}
                className="text-green-400 hover:text-green-600 cursor-pointer"
              >
                <Check className="w-4 h-4" data-testid="check-icon" />
              </button>
              <button
                onClick={cancelAddList}
                className="text-red-400 hover:text-red-600 cursor-pointer"
              >
                <X className="w-4 h-4" data-testid="cancel-icon"/>
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsAddingList(true)}
              className="flex items-center gap-2 text-sm text-white hover:text-gray-300 mt-2 w-full cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Create new list
            </button>
          )}
        </div>
      </motion.div>

      {/* Delete Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={deleteModalState.isOpen}
        closeModal={closeDeleteModal}
        list={deleteModalState.listToDelete}
      />
    </div>
  );
}
