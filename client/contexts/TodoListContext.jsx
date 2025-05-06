"use client";
import { createContext, useContext } from "react";
import useTodoLists from "@/hooks/useTodoLists";

const TodoListsContext = createContext();

export function TodoListsProvider({ children }) {
  const value = useTodoLists();
  return (
    <TodoListsContext.Provider value={value}>
      {children}
    </TodoListsContext.Provider>
  );
}

export function useTodoListsContext() {
  return useContext(TodoListsContext);
}
