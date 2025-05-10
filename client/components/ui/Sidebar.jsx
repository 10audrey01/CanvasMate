"use client";

import * as React from "react";
import {
  ChevronUp,
  Plus,
  X,
  Check,
  Calendar,
  Trash2,
  ListFilter,
} from "lucide-react";
import ConfirmDeleteModal from "./ConfirmDeleteModal";
import { useState } from "react";
import { motion } from "framer-motion";

// This component renders the sidebar, which includes task lists and view mode filters.
// It dynamically adjusts its behavior based on the `pageType` prop (e.g., 'calendar' or 'tasks').

export function Sidebar({
  lists,
  handleToggleViewing,
  handleAddTodoList,
  viewMode,
  setViewMode,
  isAggregated,
  setIsAggregated,
  pageType,
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isAddingList, setIsAddingList] = useState(false);
  const [newListName, setNewListName] = useState("");
  const [isDeleteModalOpen, setisDeleteModalOpen] = useState(false);

  const openModal = () => setisDeleteModalOpen(true);
  const closeModal = () => setisDeleteModalOpen(false);

  const toggleIsCollapsed = () => {
    // Toggles the visibility of the task lists section in the sidebar.
    setIsCollapsed(!isCollapsed);
  };

  const addNewList = () => {
    setIsAddingList(true);
  };

  const confirmAddList = () => {
    // Validates and adds a new task list, then resets the input field.
    if (!newListName.trim()) return;

    handleAddTodoList(newListName);

    setNewListName("");
    setIsAddingList(false);
  };

  const cancelAddList = () => {
    setNewListName("");
    setIsAddingList(false);
  };

  return (
    <div className="w-64 min-w-64 h-full overflow-hidden">
      {/* View mode selector: Allows users to filter tasks by date (disabled in calendar view). */}
      <div className="p-4 pb-0">
        <div className="rounded-md">
          <div className="flex items-center mb-2">
            <Calendar className={`h-4 w-4 ${pageType === 'calendar' ? 'text-gray-500' : 'text-gray-300'} mr-2`} />
            <h3 className={`text-sm ${pageType === 'calendar' ? 'text-gray-500' : 'text-gray-300'} font-medium`}>
              Filter by date
            </h3>
          </div>
          <div className="space-y-2">
            <div className="flex items-center">
              <input
                type="radio"
                id="all-tasks"
                name="view-mode"
                value="all"
                checked={viewMode === "all"}
                onChange={() => setViewMode("all")}
                disabled={pageType === 'calendar'}
                className={`w-4 h-4 ${pageType === 'calendar' ? 'text-gray-500 bg-gray-500' : 'text-blue-600 bg-gray-700'} border-gray-600 focus:ring-blue-600`}
              />
              <label
                htmlFor="all-tasks"
                className={`ml-2 text-sm ${pageType === 'calendar' ? 'text-gray-500 cursor-not-allowed' : 'text-white cursor-pointer'}`}
              >
                All tasks
              </label>
            </div>
            <div className="flex items-center">
              <input
                type="radio"
                id="due-today"
                name="view-mode"
                value="daily"
                checked={viewMode === "daily"}
                onChange={() => setViewMode("daily")}
                disabled={pageType === 'calendar'}
                className={`w-4 h-4 ${pageType === 'calendar' ? 'text-gray-500 bg-gray-500' : 'text-blue-600 bg-gray-700'} border-gray-600 focus:ring-blue-600`}
              />
              <label
                htmlFor="due-today"
                className={`ml-2 text-sm ${pageType === 'calendar' ? 'text-gray-500 cursor-not-allowed' : 'text-white cursor-pointer'}`}
              >
                Due today
              </label>
            </div>
            <div className="flex items-center">
              <input
                type="radio"
                id="due-this-week"
                name="view-mode"
                value="weekly"
                checked={viewMode === "weekly"}
                onChange={() => setViewMode("weekly")}
                disabled={pageType === 'calendar'}
                className={`w-4 h-4 ${pageType === 'calendar' ? 'text-gray-500 bg-gray-500' : 'text-blue-600 bg-gray-700'} border-gray-600 focus:ring-blue-600`}
              />
              <label
                htmlFor="due-this-week"
                className={`ml-2 text-sm ${pageType === 'calendar' ? 'text-gray-500 cursor-not-allowed' : 'text-white cursor-pointer'}`}
              >
                Due this week
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Aggregated view toggle */}
      <div className="p-4 pb-0">
        <div className="rounded-md">
          <div className="flex items-center mb-2">
            <ListFilter className="h-4 w-4 text-gray-300 mr-2" />
            <h3 className="text-sm text-gray-300 font-medium">View options</h3>
          </div>
          <div className="flex items-center">
            <label className={`relative inline-flex items-center cursor-pointer ${pageType === 'calendar' ? 'cursor-not-allowed opacity-50' : ''}`}>  
              <input
                type="checkbox"
                checked={isAggregated}
                onChange={() => setIsAggregated(!isAggregated)}
                disabled={pageType === 'calendar'}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-gray-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-600 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
              <span className="ml-3 text-sm font-medium text-white">
                Show all tasks in one list
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Lists dropdown section: Displays all task lists and allows users to add or delete lists. */}
      <div className="p-4 pt-2">
        <div className="flex items-center mb-4 mt-2 pt-2 border-t border-gray-700">
          <div className="w-full">
            <motion.button
              initial={false}
              onClick={toggleIsCollapsed}
              className="text-white cursor-pointer flex items-center justify-between w-full"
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
          </div>
        </div>

        {/* {!isCollapsed && ( */}
        <motion.div
          initial={false}
          animate={{
            height: isCollapsed ? 0 : "auto",
            opacity: isCollapsed ? 0 : 1,
          }}
          transition={{
            duration: 0.3,
            ease: "easeInOut",
          }}
          className="space-y-2"
        >
          <div className="max-h-[calc(100vh-300px)] overflow-y-auto hide-scrollbar">
            {lists.map((list) => {
              return (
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
                      className="w-3 h-3 rounded border-gray-300 text-white focus:ring-gray-500"
                    />
                    <label
                      htmlFor={list._id}
                      className="text-sm cursor-pointer text-white"
                    >
                      {list.listName}
                    </label>
                  </div>
                  {list.type === "custom" && (
                    <div>
                      <button
                        onClick={() => openModal()}
                        className="text-red-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 size={16} />
                      </button>
                      <ConfirmDeleteModal
                        isOpen={isDeleteModalOpen}
                        closeModal={closeModal}
                        list={list}
                      />
                    </div>
                  )}
                </div>
              );
            })}

            {isAddingList ? (
              <div className="flex items-center gap-2 mt-2">
                <input
                  type="text"
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  placeholder="List name"
                  className="w-full p-1 rounded text-sm text-white"
                />
                <button
                  onClick={confirmAddList}
                  className="text-green-400 hover:text-green-600 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                </button>
                <button
                  onClick={cancelAddList}
                  className="text-red-400 hover:text-red-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={addNewList}
                className="flex items-center gap-2 text-sm text-white hover:text-gray-300 mt-2 w-full cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Create new list
              </button>
            )}
          </div>
        </motion.div>
        {/* )} */}
      </div>
    </div>
  );
}