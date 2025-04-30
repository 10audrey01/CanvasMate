"use client";

import * as React from "react";
import { ChevronUp, Plus, X, Check } from "lucide-react";

export function TaskSidebar({
  lists: initialLists,
  handleToggleViewing,
  handleAddTodoList,
}) {
  const [collapsed, setCollapsed] = React.useState(false);
  const [lists, setLists] = React.useState(initialLists);

  const [isAddingList, setIsAddingList] = React.useState(false);
  const [newListName, setNewListName] = React.useState("");
  const toggleCollapsed = () => {
    setCollapsed(!collapsed);
  };

  const toggleListViewing = (id) => {
    setLists(
      lists.map((list) =>
        list.id === id ? { ...list, isViewing: !list.isViewing } : list
      )
    );
    handleToggleViewing(id);
  };

  const addNewList =  () => {
    setIsAddingList(true);
  };

  const confirmAddList =  () => {
    if (!newListName.trim()) return;
    
    handleAddTodoList(newListName);

    setNewListName("");
    setIsAddingList(false);
  };

  const cancelAddList = () => {
    setNewListName("");
    setIsAddingList(false);
  };

  React.useEffect(() => {
    setLists(initialLists);
  }, [initialLists]);


  return (
    <div className="w-64 min-w-64 h-full">
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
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
            {lists.map((list) => (
              <div
                key={list.id}
                className="flex items-center justify-between group"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id={list.id}
                    checked={list.isViewing}
                    onChange={() => toggleListViewing(list.id)}
                    className="w-4 h-4 rounded border-gray-300 text-white focus:ring-gray-500"
                  />
                  <label
                    htmlFor={list.id}
                    className="text-sm cursor-pointer text-white"
                  >
                    {list.label}
                  </label>
                </div>

                {/* Count of how many tasks their are */}
                {/* {list.count !== undefined && <span className="text-xs text-white">{list.count}</span>} */}
              </div>
            ))}

            {isAddingList ? (
              <div className="flex items-center gap-2">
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
                className="flex items-center gap-2 text-sm text-white hover:text-gray-900 mt-2 w-full cursor-pointer"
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
