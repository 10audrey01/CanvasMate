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

  const {todoLists, isLoading: todoListsLoading,  
    error: todoListsError, addTodoList, setTodoLists} = useTodoListsContext();

  const handleAddTodoList = async (listName) => {
    try {
      await addTodoList(listName);
    } catch (error) {
      console.error("Error adding todo list:", error);
    }
  }

  const isLoading = todoListsLoading;
  const error =  todoListsError;


  // Function to handle when a list is toggled in the sidebar
  const handleToggleViewing = (id) => {
    setTodoLists((prev) =>
      prev.map((list) =>
        list._id === id ? { ...list, isViewing: !list.isViewing } : list
      )
    );
  };
  
  return (
    <ProtectedUserRoute>
      { isLoading ? (
      <div className="flex flex-col min-h-[50vh] items-center justify-center text-white">
        <ClipLoader color="#ffffff" size={50} />
      </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center h-screen text-white">
        <h1>Error: {error.message}</h1>
      </div>
      ) : (
      <div className="flex gap-4 p-6 overflow-x-auto custom-scrollbar">
        <TaskSidebar lists={todoLists} handleToggleViewing={handleToggleViewing} handleAddTodoList={handleAddTodoList}/>

        {todoLists.map((list) => {
          if (list.isViewing === false) return null;

          // Custom tasks and canvas tasks look different,  so they are handled separately
          if (list.type === "custom") {
            return (
              <TaskList
                key={list._id}
                name={list.listName}
                tasks={list.tasks}
                isLoadingTasks={!list}
                type="custom"
              />
            );
          }
          if (list.type === "canvas") {
            return (
              <TaskList
                key={list._id}
                name={list.listName}
                tasks={list.tasks}
                isLoadingTasks={!list}
                type="canvas"
              />
            );
          }

          return null;
        })}
      </div>
      )
    }
    </ProtectedUserRoute>
  );
}
