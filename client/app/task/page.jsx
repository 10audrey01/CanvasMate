"use client";

import TaskList from "@/components/ui/TaskList";
import useCourses from "@/hooks/useCourses";
import useAssignments from "@/hooks/useAssignments";
import { useTodoListsContext } from "@/contexts/TodoListContext";
import { useEffect } from "react";
import { ClipLoader } from "react-spinners";
import ProtectedUserRoute from "@/components/ui/ProtectedUserRoute";
import { TaskSidebar } from "@/components/ui/TasksSidebar";
import { useState } from "react";

export default function TasksPage() {
  const {
    todoLists,
    isLoading: todoListsLoading,
    error,
    addTodoList,
    editList,
  } = useTodoListsContext();

  // Add state for view mode: 'all', 'daily', 'weekly'
  const [viewMode, setViewMode] = useState("all");

  // Function to filter tasks based on the view mode
  const filterTasksByDueDate = (tasks, mode) => {
    if (!tasks || mode === "all") return tasks;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(today);
    endOfWeek.setDate(today.getDate() + (7 - today.getDay()));

    return tasks.filter((task) => {
      if (!task.dueDate) return false;

      const taskDueDate = new Date(task.dueDate);
      taskDueDate.setHours(0, 0, 0, 0);

      if (mode === "daily") {
        return taskDueDate.getTime() === today.getTime();
      }

      if (mode === "weekly") {
        return taskDueDate >= today && taskDueDate <= endOfWeek;
      }

      return true;
    });
  };

  // Process lists to filter tasks based on view mode
  const processedLists = todoLists
    ? todoLists.map((list) => ({
        ...list,
        tasks: filterTasksByDueDate(list.tasks, viewMode),
      }))
    : [];

  const handleAddTodoList = async (listName) => {
    try {
      await addTodoList(listName);
    } catch (error) {
      console.error("Error adding todo list:", error);
    }
  };

  const isLoading = todoListsLoading;

  // Function to handle when a list is toggled in the sidebar
  const handleToggleViewing = async (list) => {
    try {
      await editList(list._id, { isViewing: !list.isViewing });
    } catch (error) {
      console.error("Error adding updating todo list:", error);
    }
  };

  return (
    <ProtectedUserRoute>
      {isLoading ? (
        <div className="flex flex-col min-h-[50vh] items-center justify-center text-white">
          <ClipLoader color="#ffffff" size={50} />
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center h-screen text-white">
          <h1>Error: {error.message}</h1>
        </div>
      ) : (
        <div className="flex flex-col gap-4 p-6">
          {/* View mode selector */}
          <div className="flex justify-center mb-4">
            <div
              className="inline-flex rounded-md shadow-sm bg-gray-700"
              role="group"
            >
              <button
                type="button"
                onClick={() => setViewMode("all")}
                className={`px-4 py-2 text-sm font-medium rounded-l-lg ${
                  viewMode === "all"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                }`}
              >
                All Tasks
              </button>
              <button
                type="button"
                onClick={() => setViewMode("daily")}
                className={`px-4 py-2 text-sm font-medium ${
                  viewMode === "daily"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                }`}
              >
                Due Today
              </button>
              <button
                type="button"
                onClick={() => setViewMode("weekly")}
                className={`px-4 py-2 text-sm font-medium rounded-r-lg ${
                  viewMode === "weekly"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                }`}
              >
                Due This Week
              </button>
            </div>
          </div>

          <div className="flex gap-4 overflow-x-auto custom-scrollbar">
            <TaskSidebar
              lists={todoLists}
              handleToggleViewing={handleToggleViewing}
              handleAddTodoList={handleAddTodoList}
            />

            {processedLists.map((list) => {
              if (list.isViewing === false) return null;

              // Only show lists that have tasks after filtering (except in "all" mode)
              if (
                viewMode !== "all" &&
                (!list.tasks || list.tasks.length === 0)
              )
                return null;

              return (
                <TaskList
                  key={list._id}
                  name={list.listName}
                  tasks={list.tasks}
                  isLoadingTasks={!list}
                  viewMode={viewMode}
                />
              );
            })}
          </div>
        </div>
      )}
    </ProtectedUserRoute>
  );
}
