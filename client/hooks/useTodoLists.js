"use client";
import axios from "axios";
import { useEffect, useState } from "react";
import { useAuthContext } from "@/hooks/useAuthContext";

// This hook manages the state of custom todo lists and provides functions to fetch, add, delete, and update todos.
const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

export default function useTodoLists() {
  const [todoLists, setTodoLists] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuthContext();

  async function fetchTodoLists() {
    setIsLoading(true);
    setError(null);

    try {
      const response = await axios.get(
        `${API_BASE_URL}/api/users/canvas/sync`,
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
            "Canvas-Token": user.canvasToken,
          },
        }
      );

      setTodoLists(response.data);

      setIsLoading(false);
    } catch (err) {
      setError(err);
      setIsLoading(false);
      console.error("Error fetching courses:", err);
    }
  }

  async function addTodoList(listName) {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/users/todoLists`,
        { listName },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );
      const newList = response.data.addedTodoList;

      setTodoLists((prev) => [
        ...prev,
        {
          _id: newList._id,
          listName: newList.listName,
          tasks: newList.tasks || [],
          isViewing: true,
          type: newList.type,
        },
      ]);
    } catch (err) {
      console.error("Error adding todo list:", err);
      setError(err);
    }
  }

  async function addTaskToTodoList(listName, task) {
    try {
      const response = await axios.put(
        `${API_BASE_URL}/api/users/todoLists`,
        { listName, task },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );

      // Update the todo list with the new task
      const updatedList = response.data.updatedList;
      setTodoLists((prevLists) =>
        prevLists.map((list) =>
          list._id === updatedList._id
            ? { ...list, tasks: updatedList.tasks }
            : list
        )
      );
    } catch (err) {
      console.error("Error adding todo list:", err);
      setError(err);
    }
  }

  async function editList(listId, updatedFields) {
    try {
      const response = await axios.patch(
        `${API_BASE_URL}/api/users/todoLists`,
        {
          listId,
          updatedFields,
        },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );

      // Update state with the returned todoLists
      setTodoLists(response.data.todoLists);
    } catch (err) {
      console.error("Error updating list:", err);
      setError(err);
    }
  }

  async function editTask(listName, taskId, updatedFields) {
    try {
      const response = await axios.patch(
        `${API_BASE_URL}/api/users/todoLists/tasks`,
        {
          listName,
          taskId,
          updatedFields,
        },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );

      // Update state with the returned todoLists
      setTodoLists(response.data.todoLists);
    } catch (err) {
      console.error("Error updating task:", err);
      setError(err);
    }
  }

  async function addSubtaskToTask(listName, taskId, subtask) {
    try {
      console.log("Payload for addSubtaskToTask:", {
        listName,
        taskId,
        subtask: {
          ...subtask,
        },
      });
      const response = await axios.put(
        `${API_BASE_URL}/api/users/todoLists/tasks`,
        {
          listName, taskId, subtask: {
            ...subtask,
          }
        },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );

      // Update state with the returned todoLists
      setTodoLists(response.data.todoLists);
    } catch (err) {
      console.error("Error adding todo list:", err);
      setError(err);
    }
  }

  async function deleteSubtask(listName, taskId, subtaskId) {
    try {
      const response = await axios.delete(
        `${API_BASE_URL}/api/users/todoLists/tasks/subtasks`,
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
          data: { listName, taskId, subtaskId },
        }
      );

      // Update state with the returned todoLists
      setTodoLists(response.data.todoLists);
    } catch (err) {
      console.error("Error adding todo list:", err);
      setError(err);
    }
  }

  async function editSubtask(listName, taskId, subtaskId, updatedFields) {
    try {
      const response = await axios.patch(
        `${API_BASE_URL}/api/users/todoLists/tasks/subtasks`,
        {
          listName,
          taskId,
          subtaskId,
          updatedFields: {
            ...updatedFields, 
          },
        },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );

      // Update state with the returned todoLists
      setTodoLists(response.data.todoLists);
    } catch (err) {
      console.error("Error updating task:", err);
      setError(err);
    }
  }

  useEffect(() => {
    if (user) {
      fetchTodoLists();
    }
  }, [user]);

  return {
    todoLists,
    isLoading,
    error,
    fetchTodoLists,
    addTodoList,
    addTaskToTodoList,
    addSubtaskToTask,
    editTask,
    editList,
    editSubtask,
    deleteSubtask,
  };
}
