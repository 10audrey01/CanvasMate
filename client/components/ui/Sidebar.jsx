"use client";

import * as React from "react";
import { ChevronUp, Plus, X, Check, Calendar, Trash2 } from "lucide-react";
import ConfirmDeleteModal from "./ConfirmDeleteModal";
import { useState } from "react";

// This component renders the sidebar, which includes task lists and view mode filters.
// It dynamically adjusts its behavior based on the `pageType` prop (e.g., 'calendar' or 'tasks').

export function Sidebar({
  lists,
  handleToggleViewing,
  handleAddTodoList,
  viewMode,
  setViewMode,
  pageType,
}) {
  const [collapsed, setCollapsed] = React.useState(false);
  const [isAddingList, setIsAddingList] = React.useState(false);
  const [newListName, setNewListName] = React.useState("");
  const [isDeleteModalOpen, setisDeleteModalOpen] = useState(false);

  const openModal = () => setisDeleteModalOpen(true);
  const closeModal = () => setisDeleteModalOpen(false);

  const toggleCollapsed = () => {
    // Toggles the visibility of the task lists section in the sidebar.
    setCollapsed(!collapsed);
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
    <div className="w-64 min-w-64 h-full">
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

      {/* Lists dropdown section: Displays all task lists and allows users to add or delete lists. */}
      <div className="p-4 pt-2">
        <div className="flex items-center justify-between mb-4 mt-2 pt-2 border-t border-gray-700">
          <h2 className="text-lg font-medium text-white">Lists</h2>
          <button
            onClick={toggleCollapsed}
            className="text-white hover:text-gray-700"
          >
            <ChevronUp className={`h-5 w-5 ${collapsed ? "rotate-180" : ""}`} />
          </button>
        </div>

        {!collapsed && (
          <div className="space-y-2">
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
                      className="w-4 h-4 rounded border-gray-300 text-white focus:ring-gray-500"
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
        )}
      </div>
    </div>
  );
}
